"""Rebuild the published office index from the three reviewed source snapshots.

The input snapshots are research downloads and are not needed at runtime. Their
original URLs, dates, and attribution are documented in README.md.
"""
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).parent
START = '2006-12-01'
END = '2026-12-01'

current_names = {
    'Amit Shah', 'Ashwini Vaishnaw', 'Bhupender Yadav', 'Chirag Paswan',
    'G. Kishan Reddy', 'Giriraj Singh', 'H. D. Kumaraswamy',
    'Hardeep Singh Puri', 'Jagat Prakash Nadda', 'Jitan Ram Manjhi',
    'Jual Oram', 'Jyotiraditya Scindia', 'Kiren Rijiju', 'Piyush Goyal',
    'Pralhad Joshi', 'Rajnath Singh', 'Sarbananda Sonowal',
    'Shivraj Singh Chouhan', 'Nitin Gadkari',
    'Annapurna Devi Yadav', 'Chandrakant Raghunath Patil',
    'Gajendrasingh Shekhawat', 'Manohar Lal Khattar',
    'Mansukh L. Mandaviya', 'Nirmala Sitaraman',
    'Rajiv Ranjan Singh', 'Rammohan Naidu Kinjarapu',
    'Subrahmanyam Jaishankar', 'Virendra Kumar Khatik'
}

union = json.loads((ROOT / 'sources/union-tenures.json').read_text())
grouped = defaultdict(list)
for row in union:
    line = row['line']
    if row['role'] != 'Cabinet Minister' or row['start_date'] > END or (row['end_date'] and row['end_date'] < START):
        continue
    if row['officer_name'] in current_names:
        continue
    grouped[row['officer_id']].append((line, row))

records = []
for officer_id, terms in grouped.items():
    name = terms[0][1]['officer_name']
    start = min(t['start_date'] for _, t in terms)
    ends = [t['end_date'] for _, t in terms if t['end_date'] and t['end_date'] != 'to_date']
    end = max(ends) if ends else None
    line = terms[0][0]
    records.append({
        'id': 'union-' + officer_id.lower(), 'name': name, 'category': 'Union Cabinet',
        'role': 'Union Cabinet minister', 'party': None, 'state': None,
        'period': f'{start} – {end or "2024 snapshot"}',
        'source': f'https://github.com/orgpedia/cabsec/blob/main/flow/buildTenure_/output/tenures.csv#L{line}',
        'sourceLabel': 'Cabinet tenure data', 'sourceDate': 'through 2024'
    })

state = json.loads((ROOT / 'sources/state-government-2026-09-17.json').read_text())
for index, row in enumerate(state):
    rank = {'CM': 'Chief minister', 'DyCM': 'Deputy chief minister', 'Cabinet': 'State cabinet minister'}[row['rank']]
    source = 'https://prd.kerala.gov.in/en/council-of-ministers' if row['state'] == 'Kerala' else row['source']
    records.append({
        'id': f'state-2026-{index}', 'name': row['name'], 'category': 'State Cabinet',
        'role': rank, 'party': row['party'], 'state': row['state'],
        'period': '17 Sep 2026 snapshot', 'source': source,
        'sourceLabel': 'Office source', 'sourceDate': '2026-09-17'
    })

history = json.loads((ROOT / 'sources/cm-history.json').read_text())
party_names = {
    'INC': 'Indian National Congress', 'BJP': 'Bharatiya Janata Party',
    'CPM': 'Communist Party of India (Marxist)',
    'ADMK': 'All India Anna Dravida Munnetra Kazhagam',
    'NPF': "Naga People's Front", 'BJD': 'Biju Janata Dal',
    'JD(S)': 'Janata Dal (Secular)', 'MNF': 'Mizo National Front',
    'SDF': 'Sikkim Democratic Front', 'DMK': 'Dravida Munnetra Kazhagam',
    'TDP': 'Telugu Desam Party', 'YSRCP': 'YSR Congress Party',
    'JKN': 'Jammu & Kashmir National Conference',
    'JKPDP': 'Jammu & Kashmir Peoples Democratic Party',
    'JPDP': 'Jammu & Kashmir Peoples Democratic Party',
    'UDP': 'United Democratic Party',
    'NDPP': 'Nationalist Democratic Progressive Party',
    'SP': 'Samajwadi Party'
}

def clean_name(name):
    return re.sub(r'^(?:Shri\.?|Sri\.?|Smt\.?|Ms\.?|Dr\.?|Thiru|Selvi|Maj\.General\.)\s*', '', name).strip().removesuffix(' 0')
cm_grouped = defaultdict(list)
for row in history:
    line = row['line']
    if row['Administrative_Rule'] == 'TRUE' or row['Start_Date'] > '2022-12-31' or row['End_Date'] < START:
        continue
    cm_grouped[(row['State_Name'], row['Name'])].append((line, row))
for (state_name, name), terms in cm_grouped.items():
    first = min(t['Start_Date'] for _, t in terms)
    last = max(t['End_Date'] for _, t in terms)
    line = terms[0][0]
    party = terms[-1][1]['Party']
    records.append({
        'id': f'cm-history-{line}', 'name': clean_name(name),
        'category': 'Chief Minister', 'role': 'Chief minister',
        'party': party_names.get(party, party or None), 'state': state_name.replace('_', ' '),
        'period': f'{first} – {last}',
        'source': f'https://github.com/tcpd/cm-data-release/blob/main/TCPD-CMID_1962_2022.csv#L{line}',
        'sourceLabel': 'CM tenure data', 'sourceDate': 'through 2022'
    })

# Telangana was created in 2014 and is absent from the 20-state TCPD release.
# This separately sourced term closes one prominent chief-minister gap.
records.append({
    'id': 'cm-history-telangana-kcr', 'name': 'K. Chandrashekar Rao',
    'category': 'Chief Minister', 'role': 'Former chief minister',
    'party': 'Bharat Rashtra Samithi', 'state': 'Telangana',
    'period': '2014-06-02 – 2023-12-07',
    'source': 'https://indianexpress.com/about/k-chandrashekar-rao/',
    'sourceLabel': 'CM tenure profile', 'sourceDate': 'through 2023'
})
records.append({
    'id': 'cm-history-bihar-nitish', 'name': 'Nitish Kumar',
    'category': 'Chief Minister', 'role': 'Former chief minister',
    'party': 'Janata Dal (United)', 'state': 'Bihar',
    'period': 'Former CM as of Nov 2026; served since 2005',
    'source': 'https://cm.bihar.gov.in/users/viewnews.aspx?id=4484',
    'sourceLabel': 'Bihar CM Secretariat', 'sourceDate': '2026-11-04'
})

party_leaders = [
    ('Mallikarjun Kharge', 'Congress president', 'Indian National Congress', 'https://inc.in/leadership/shri-mallikarjun-kharge'),
    ('Jagat Prakash Nadda', 'BJP president in 2025', 'Bharatiya Janata Party', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2160577&lang=2&reg=48'),
    ('Rahul Gandhi', 'Leader of Opposition, Lok Sabha', 'Indian National Congress', 'https://sansad.in/ls/about/leader-of-opposition'),
    ('Priyanka Gandhi Vadra', 'Congress general secretary', 'Indian National Congress', 'https://inc.in/media/press-releases/shri-mallikarjun-kharge-shri-rahul-gandhi-smt-priyanka-gandhi-vadra-addressed-the-media-in-new-delhi'),
    ('Sonia Gandhi', 'Former Congress president', 'Indian National Congress', 'https://inc.in/congress-sandesh/report/presentation-of-certificate-of-election-to-the-newly-elected-congress-president'),
    ('Akhilesh Yadav', 'Samajwadi Party president', 'Samajwadi Party', 'https://samajwadiparty.in/party-president'),
    ('Mayawati', 'BSP president', 'Bahujan Samaj Party', 'https://sansad.in/getFile/loksabhaquestions/annex/184/AU5418_CBAsUr.pdf?source=pqals#page=2'),
    ('Arvind Kejriwal', 'AAP national convenor', 'Aam Aadmi Party', 'https://aamaadmiparty.org/aap-news/aap-national-council-meeting-arvind-kejriwal-unanimously-re-elected-as-national-convenor/'),
    ('M. A. Baby', 'CPI(M) general secretary', 'Communist Party of India (Marxist)', 'https://cpim.org/leadership/'),
    ('Asaduddin Owaisi', 'AIMIM president', 'All India Majlis-e-Ittehadul Muslimeen', 'https://www.aimim.org/our-leaders/'),
    ('Abhishek Banerjee', 'Trinamool Congress national general secretary', 'All India Trinamool Congress', 'https://aitcofficial.org/new-trinamool-committee-formed/'),
    ('Mamata Banerjee', 'Trinamool Congress chairperson', 'All India Trinamool Congress', 'https://aitcofficial.org/biography/'),
    ('Conrad K. Sangma', 'NPP president in 2025', 'National People’s Party', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2160577&lang=2&reg=48'),
    ('Ramgopal Yadav', 'Samajwadi Party secretary general in 2025', 'Samajwadi Party', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2160577&lang=2&reg=48'),
    ('Palla Srinivasa Rao', 'Telugu Desam state president in 2025', 'Telugu Desam Party', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2160577&lang=2&reg=48'),
    ('Brishaketu Debbarma', 'Tipra Motha general secretary in 2025', 'Tipra Motha Party', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2160577&lang=2&reg=48'),
    ('Prem Kumar Reang', 'IPFT president in 2025', "Indigenous People's Front of Tripura", 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2160577&lang=2&reg=48'),
    ('Kalvakuntla Taraka Rama Rao', 'BRS working president in 2025', 'Bharat Rashtra Samithi', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2160577&lang=2&reg=48'),
    ('Debi Prasad Mishra', 'BJD senior vice-president in 2025', 'Biju Janata Dal', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2160577&lang=2&reg=48'),
    ('K. R. Shivakumar', 'JD(S) national general secretary in 2025', 'Janata Dal (Secular)', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2160577&lang=2&reg=48'),
]
for index, (name, role, party, source) in enumerate(party_leaders):
    records.append({
        'id': f'party-{index}', 'name': name, 'category': 'Party Leader',
        'role': role, 'party': party, 'state': None,
        'period': '2025 role record' if 'PRID=2160577' in source else 'Role source linked',
        'source': source, 'sourceLabel': 'Role source',
        'sourceDate': '2025-08-25' if 'PRID=2160577' in source else None
    })

payload = json.dumps(records, ensure_ascii=False, separators=(',', ':'))
(ROOT / 'leader-index.js').write_text('export const additionalLeaders = ' + payload + ';\n')
print(f'{len(records)} additional office records: {len(grouped)} Union, {len(state)} state, {len(cm_grouped) + 2} chief minister, {len(party_leaders)} party')
