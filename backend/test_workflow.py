"""Integration tests. No network, production credentials or real data are needed."""
import json
import os
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

from fastapi.testclient import TestClient
from main import app, DATA_UMKM
from agent import Brief, make_case

ADMIN = "a" * 28
KEYS = {p["id"]: p["id"] + "b" * 24 for p in DATA_UMKM}


def auth(key):
    return {"Authorization": "Bearer " + key}


def brief(**overrides):
    return {"request_id": str(uuid4()), "goal": "Butuh konsumsi untuk seminar",
            "event": "Festival Kampus", "people": 200, "target": 350000, "location": "Malang",
            "audience": "mahasiswa seminar", "facilities": ["stan", "mc", "logo", "sosial", "distribusi"],
            **overrides}


class Flow(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        env = patch.dict(os.environ, {"SOKONG_DB": str(Path(temp.name)/"test.sqlite3"),
            "SOKONG_PANITIA_KEY": ADMIN, "SOKONG_UMKM_KEYS": json.dumps(KEYS),
            "GEMINI_API_KEY": "", "SOKONG_DEMO": "0", "DATABASE_URL": "", "VERCEL": ""})
        env.start()
        self.addCleanup(env.stop)
        self.client = TestClient(app)
        self.addCleanup(self.client.close)
        self.url = "/api/agen/kasus"

    def create(self, **kw):
        r = self.client.post(self.url, json=brief(**kw), headers=auth(ADMIN))
        self.assertEqual(r.status_code, 200, r.text)
        return r.json()

    def act(self, case, action, key=ADMIN, status=200, **kw):
        r = self.client.post(self.url + "/" + case["id"], headers=auth(key),
                             json={"rev": case["rev"], "action": action, **kw})
        self.assertEqual(r.status_code, status, r.text)
        return r.json()

    def choose(self):
        case = self.create(goal="20 gelas kopi")
        self.assertEqual(case["options"][0]["id"], "umkm-01")
        return self.act(case, "pilih", partner_id="umkm-01")

    def test_all_partners_and_caps(self):
        available = ["stan","mc","logo","sosial","distribusi","presentasi","banner"]
        for p, query in zip(DATA_UMKM, "kopi spanduk ayam laundry coworking kaos teh dokumentasi roti rambut motor kacamata pulpen salad proyektor".split(), strict=True):
            plan = self.create(goal="Butuh " + query, facilities=available, target=500000)
            self.assertEqual(plan["options"][0]["id"], p["id"])
            self.assertEqual(plan["options"][0]["cash"], p["anggaran_tunai_maks"])

    def test_provisioned_merchants_and_local_isolation(self):
        with patch.dict(os.environ, {"SOKONG_UMKM_KEYS": json.dumps({"umkm-01":KEYS["umkm-01"]})}):
            self.assertEqual(self.create(goal="40 kotak nasi")["status"], "kosong")
        with patch.dict(os.environ, {"SOKONG_DEMO":"1", "DATABASE_URL":"unused"}):
            c = self.client.post(self.url,json=brief(goal="kopi"),headers=auth("demo-panitia"))
            self.assertEqual(c.status_code,200)
            self.assertEqual(self.client.get("/api/agen/status").json()["database"],"sqlite")
        with patch.dict(os.environ, {"VERCEL":"1","SOKONG_DEMO":"1"}):
            self.assertEqual(self.client.get(self.url,headers=auth("demo-panitia")).status_code,401)
            self.assertEqual(self.client.get(self.url,headers=auth(ADMIN)).status_code,503)

    def test_no_stall_and_unknown_goal(self):
        case = self.create(goal="kopi", facilities=["mc"])
        self.assertEqual(case["status"], "kosong")
        self.assertIn("stan", case["blocked"][0]["missing"])
        self.assertEqual(self.create(goal="mikroskop")["options"], [])
        choices = self.create(facilities=["mc","distribusi"])
        self.assertEqual(choices["options"][0]["id"], "umkm-03")
        self.act(choices, "pilih", partner_id="umkm-01", status=422)

    def test_identity_and_validation(self):
        self.assertEqual(self.client.get(self.url).status_code, 401)
        self.assertEqual(self.client.post(self.url, json=brief(), headers=auth(KEYS["umkm-01"])).status_code,403)
        self.assertEqual(self.client.post(self.url, json=brief(people=0), headers=auth(ADMIN)).status_code,422)
        case = self.choose()
        self.act(case,"setuju",KEYS["umkm-02"],404)
        self.act(case,"setuju",role="mitra",status=422)
        self.assertFalse(self.client.get(self.url,headers=auth(KEYS["umkm-02"])).json()["items"])
        self.act(case,"revisi",cash=310000,note="Naik",status=422)
        self.act(case,"bukti",index=0,link="https://example.org",status=409)

    def test_publication_version_and_reload(self):
        key = KEYS["umkm-01"]
        first = self.choose()
        approved = self.act(first, "setuju")
        self.assertEqual(approved["status"], "menunggu")
        self.act(approved, "setuju", status=409)
        revision = self.act(approved, "revisi", key, cash=200000, note="Anggaran akhir")
        self.assertEqual(revision["approvals"], [])
        self.assertEqual(revision["version"], 2)
        self.act(approved, "setuju", key, status=409)
        one = self.act(revision, "setuju", key)
        self.assertEqual(one["status"], "menunggu")
        done = self.act(one, "setuju")
        self.assertEqual(done["status"], "terbit")
        self.assertEqual(done["offer"]["per_person"], 1000)
        self.assertEqual(len(done["evidence"]), 2)
        self.act(one, "setuju", status=409)
        self.act(done, "tolak", note="Terlambat",status=409)
        self.act(done, "bukti", index=0, link="http://example.org", status=422)
        self.act(done, "bukti", index=0, link="https://example.org/test")
        loaded = self.client.get(self.url,headers=auth(key)).json()["items"][0]
        self.assertEqual(loaded["evidence"][0]["link"], "https://example.org/test")
        self.assertEqual(len([t for t in loaded["log"] if t["action"] == "terbit"]), 1)

    def test_concurrent_approval(self):
        case = self.act(self.choose(),"setuju")
        def vote(_):
            return self.client.post(self.url+"/"+case["id"], headers=auth(KEYS["umkm-01"]),
                json={"action":"setuju", "rev":case["rev"]}).status_code
        with ThreadPoolExecutor(max_workers=2) as workers:
            self.assertEqual(sorted(workers.map(vote, range(2))), [200,409])

    def test_reject_and_idempotency(self):
        refuse = self.act(self.choose(), "tolak", KEYS["umkm-01"],note="Stok habis")
        self.act(refuse,"setuju",status=409)
        b = brief(use_ai=True)
        for _ in range(2):
            r = self.client.post(self.url,json=b,headers=auth(ADMIN)).json()
            self.assertEqual(r["mode"], "aturan")
            self.assertEqual(r["log"][0]["action"], "fallback")
        self.assertEqual(len(self.client.get(self.url,headers=auth(ADMIN)).json()["items"]),2)

    def test_gemini_tool_calls_offline(self):
        from google.genai import types
        inputs = brief(use_ai=True)
        answers = iter([("search_partners",{"keywords":"konsumsi"}),
            ("negotiate",{}),("negotiate",{}),("prepare_draft",{})])
        def respond(**kwargs):
            name, args = next(answers)
            if name == "negotiate":
                data = kwargs["contents"][-1].parts[0].function_response.response
                args["ids"] = [data["remaining"][0]["id"]]
                if data["offers"]:
                    self.assertEqual(len(kwargs["config"].tools[0].function_declarations), 2)
            if name == "prepare_draft":
                data = kwargs["contents"][-1].parts[0].function_response.response
                args["partner_id"] = data["offers"][-1]["id"]
            self.assertIn(name, [tool.name for tool in kwargs["config"].tools[0].function_declarations])
            part = types.Part.from_function_call(name=name, args=args)
            return types.GenerateContentResponse(candidates=[
                types.Candidate(content=types.Content(role="model", parts=[part]))])
        with patch.dict(os.environ,{"GEMINI_API_KEY":"fake"}), patch("google.genai.Client") as mock:
            mock.return_value.models.generate_content.side_effect = respond
            plan = make_case(Brief(**inputs),DATA_UMKM)
            self.assertNotEqual(plan["mode"],"aturan")
            self.assertEqual([t["action"] for t in plan["log"]],
                             ["search_partners", "negotiate", "negotiate", "prepare_draft"])
            mock.return_value.models.generate_content.side_effect = ValueError()
            plan = make_case(Brief(**inputs),DATA_UMKM)
            self.assertEqual(plan["mode"],"aturan")
            self.assertEqual(plan["log"][0]["action"], "fallback")


if __name__ == "__main__":
    unittest.main()
