from io import BytesIO
import json
from pathlib import Path
import tempfile
import unittest

from community import APIError, Community
from my_list import MyList, fetch_anilist


class MyListTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.community = Community(Path(__file__).resolve().parents[1], Path(folder.name) / 'lists.sqlite3')
        self.user = {'id': 1}
        with self.community.db() as db:
            db.executemany('INSERT INTO users VALUES(?,?,?,0)', [(1, 'One', 'x'), (2, 'Two', 'x')])

    def test_provider_pagination_uses_the_two_watching_statuses(self):
        def opener(request, timeout):
            self.assertEqual(request.full_url, 'https://graphql.anilist.co')
            self.assertIsNone(request.get_header('Authorization'))
            payload = json.loads(request.data)
            self.assertIn('[CURRENT, COMPLETED]', payload['query'])
            chunk = payload['variables']['chunk']
            return BytesIO(json.dumps({'data': {'MediaListCollection': {
                'hasNextChunk': chunk == 1, 'lists': [{'entries': [{'mediaId': chunk}, {'mediaId': 5}]}],
            }}}).encode())
        self.assertEqual(fetch_anilist('Player', opener), {1, 2, 5})
        with self.assertRaises(APIError):
            fetch_anilist('Player?token=test', opener)

