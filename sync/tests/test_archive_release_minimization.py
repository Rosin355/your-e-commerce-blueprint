"""Focused checks for the already implemented private archive projection."""
import csv
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location(
    "archive_importer", Path(__file__).parents[1] / "history/import-private-archive.py"
)
if spec is None or spec.loader is None:
    raise RuntimeError("Archive importer unavailable")
archive = importlib.util.module_from_spec(spec)
spec.loader.exec_module(archive)


class ArchiveReleaseRules(unittest.TestCase):
    def test_projection_keeps_only_five_authorized_fields(self):
        source = io.StringIO()
        writer = csv.DictWriter(source, fieldnames=[
            'ID', 'first_name', 'last_name', 'user_email', 'orders', 'roles', 'password', 'address'
        ])
        writer.writeheader()
        writer.writerow(dict(ID=1, first_name='Fixture', last_name='Synthetic',
                             user_email='fixture@example.invalid', orders=2, roles='customer',
                             password='excluded-fixture', address='excluded-fixture'))
        source.seek(0)
        rows, accounts = archive.project(source)
        self.assertEqual(accounts, 1)
        payload = json.loads(archive.payload_for(rows))
        self.assertEqual(set(payload[0]), {'woo_id', 'first_name', 'last_name', 'email', 'purchases'})
        self.assertEqual(payload[0]['purchases'], 2)

    def test_private_selection_never_includes_unapproved_id(self):
        rows = [(1, 'Fixture', 'One', 'one@example.invalid', 2),
                (2, 'Fixture', 'Two', 'two@example.invalid', 0)]
        with tempfile.TemporaryDirectory() as folder:
            decision = Path(folder) / 'scope.json'
            decision.write_text(json.dumps(dict(reference='fixture', customers=1, buyers=1,
                                                purchases=2, woo_ids=[1])))
            decision.chmod(0o600)
            selected, reference = archive.select_scope(rows, decision)
            self.assertEqual(reference, 'fixture')
            self.assertEqual([row[0] for row in selected], [1])

    def test_projection_does_not_create_newsletter_consent(self):
        payload = json.loads(archive.payload_for([(1, 'Fixture', 'One', 'one@example.invalid', 0)]))
        self.assertNotIn('marketing_status', payload[0])
        self.assertNotIn('accepts_marketing', payload[0])
        self.assertNotIn('consent', payload[0])


if __name__ == '__main__':
    unittest.main()