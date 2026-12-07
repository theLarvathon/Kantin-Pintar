import unittest
from app import create_app
from data.menus import MENUS

class ApiTest(unittest.TestCase):
    def setUp(self):
        self.client = create_app().test_client()

    def post(self, body):
        return self.client.post("/api/recommend", json=body)

    def test_health_and_menus(self):
        self.assertEqual(self.client.get("/api/health").get_json()["status"], "ok")
        data = self.client.get("/api/menus").get_json()["data"]
        self.assertEqual(sum(len(v) for v in data["categories"].values()), len(MENUS))

    def test_algorithms_valid_and_optimal(self):
        for budget, max_time in [(20000, 10), (30000, 10), (15000, 10), (30000, 40), (100000, 60), (10000, 5)]:
            res = self.post({"budget": budget, "max_time": max_time})
            self.assertEqual(res.status_code, 200)
            d = res.get_json()["data"]
            for key in ("greedy", "recursive", "dynamic_programming"):
                p = d[key]["planning"]
                self.assertLessEqual(p["total_cost"], budget)
                self.assertLessEqual(d[key]["prep_time"], max(0, max_time - 5))
                self.assertLessEqual(p["total_time"] if d[key]["found"] else 0, max_time)
                self.assertEqual(p["remaining_budget"], budget - p["total_cost"])
            self.assertEqual(d["recursive"]["total_benefit"], d["dynamic_programming"]["total_benefit"])
            self.assertGreaterEqual(d["dynamic_programming"]["total_benefit"], d["greedy"]["total_benefit"])

    def test_no_combination_message(self):
        d = self.post({"budget": 10000, "max_time": 5}).get_json()["data"]
        self.assertIsNotNone(d["message"])
        self.assertEqual(d["planning_result"]["total_time"], 0)

    def test_validation_errors(self):
        for body in [None, {}, {"budget": 1000}, {"budget": "", "max_time": 5}, {"budget": 0, "max_time": 5},
                     {"budget": 5000, "max_time": -1}, {"budget": "abc", "max_time": 5}, {"budget": 5000, "max_time": 5.5}, {"budget": True, "max_time": 5}]:
            res = self.post(body) if body is not None else self.client.post("/api/recommend", data="x")
            self.assertEqual(res.status_code, 400, body)
            self.assertFalse(res.get_json()["success"])

    def test_not_found_and_static(self):
        self.assertEqual(self.client.get("/api/nope").status_code, 404)
        self.assertEqual(self.client.get("/api/recommend").status_code, 405)
        self.assertEqual(self.client.get("/backend/app.py").status_code, 404)
        self.assertEqual(self.client.get("/").status_code, 200)
        self.assertEqual(self.client.get("/app.js").status_code, 200)

if __name__ == "__main__":
    unittest.main()
