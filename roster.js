const rosterSource = 'https://www.pmindia.gov.in/en/news_updates/portfolios-of-the-union-council-of-ministers-2/';
const scrollSource = 'https://scroll.in/article/1094109/education-crisis-in-india-puts-spotlight-on-cabinet-ministers-children-studying-abroad';

const rows = [
  ['narendra-modi', 'Narendra Modi', 'Prime Minister'],
  ['rajnath-singh', 'Raj Nath Singh', 'Defence'],
  ['amit-shah', 'Amit Shah', 'Home Affairs; Cooperation'],
  ['nitin-gadkari', 'Nitin Jairam Gadkari', 'Road Transport and Highways'],
  ['jp-nadda', 'Jagat Prakash Nadda', 'Health and Family Welfare; Chemicals and Fertilizers'],
  ['shivraj-chouhan', 'Shivraj Singh Chouhan', 'Agriculture and Farmers Welfare; Rural Development'],
  ['nirmala-sitharaman', 'Nirmala Sitharaman', 'Finance; Corporate Affairs'],
  ['s-jaishankar', 'S. Jaishankar', 'External Affairs'],
  ['manohar-lal', 'Manohar Lal', 'Housing and Urban Affairs; Power'],
  ['hd-kumaraswamy', 'H. D. Kumaraswamy', 'Heavy Industries; Steel'],
  ['piyush-goyal', 'Piyush Goyal', 'Commerce and Industry'],
  ['jitan-ram-manjhi', 'Jitan Ram Manjhi', 'Micro, Small and Medium Enterprises'],
  ['lalan-singh', 'Rajiv Ranjan Singh (Lalan Singh)', 'Panchayati Raj; Fisheries, Animal Husbandry and Dairying'],
  ['sarbananda-sonowal', 'Sarbananda Sonowal', 'Ports, Shipping and Waterways'],
  ['virendra-kumar', 'Virendra Kumar', 'Social Justice and Empowerment'],
  ['rammohan-naidu', 'Kinjarapu Rammohan Naidu', 'Civil Aviation'],
  ['pralhad-joshi', 'Pralhad Joshi', 'Consumer Affairs, Food and Public Distribution; New and Renewable Energy; Education'],
  ['jual-oram', 'Jual Oram', 'Tribal Affairs'],
  ['giriraj-singh', 'Giriraj Singh', 'Textiles'],
  ['ashwini-vaishnaw', 'Ashwini Vaishnaw', 'Railways; Information and Broadcasting; Electronics and IT'],
  ['jyotiraditya-scindia', 'Jyotiraditya M. Scindia', 'Communications; Development of North Eastern Region'],
  ['bhupender-yadav', 'Bhupender Yadav', 'Environment, Forest and Climate Change'],
  ['gajendra-shekhawat', 'Gajendra Singh Shekhawat', 'Culture; Tourism'],
  ['annpurna-devi', 'Annpurna Devi', 'Women and Child Development'],
  ['kiren-rijiju', 'Kiren Rijiju', 'Parliamentary Affairs; Minority Affairs'],
  ['hardeep-puri', 'Hardeep Singh Puri', 'Petroleum and Natural Gas'],
  ['mansukh-mandaviya', 'Mansukh Mandaviya', 'Labour and Employment; Youth Affairs and Sports'],
  ['g-kishan-reddy', 'G. Kishan Reddy', 'Coal; Mines'],
  ['chirag-paswan', 'Chirag Paswan', 'Food Processing Industries'],
  ['cr-patil', 'C. R. Patil', 'Jal Shakti']
];

const noChildrenReported = new Set(['manohar-lal', 'sarbananda-sonowal', 'chirag-paswan']);
const familyContext = {
  'narendra-modi': ['CFR profile lists no children', 'https://www.cfr.org/articles/hello-narendra-modi-prime-minister-india'],
  'rammohan-naidu': ['July 2026 review reports only young children; no adult profile', scrollSource],
  'kiren-rijiju': ['July 2026 review discusses his children’s education; no adult profile displayed because age is unverified', scrollSource],
  'lalan-singh': ['Parliamentary biography lists one daughter; education not verified here', 'https://d3u7ubx0okog7j.cloudfront.net/documents/LS_MPs_Bio_Profile_SDaZbHd.pdf#page=907'],
  'pralhad-joshi': ['Parliamentary biography lists three daughters; adult education not verified here', 'https://sansad.in/ls/members/biographyM/3982?from=members'],
  'virendra-kumar': ['Government biography lists three daughters and one son; education not verified here', 'https://depwd.gov.in/en/dr-virendra-kumar/'],
  'g-kishan-reddy': ['His official biography names daughter Vaishnavi and son Tanmai and says they were pursuing higher studies in 2024; institutions and countries are not stated', 'https://www.gkishanreddy.com/pdf/gkr-2024.pdf#page=1'],
  'jual-oram': ['Parliamentary profile lists two daughters; education not verified here', 'https://sansad.in/ls/members/biographyM/279'],
  'giriraj-singh': ['Parliamentary profile lists one daughter; education not verified here', 'https://sansad.in/ls/members/biography/4641?from=members'],
  'bhupender-yadav': ['July 2026 review reports that an unnamed daughter obtained a degree from Parsons in 2021; a name and other details are not verified here', scrollSource],
  'annpurna-devi': ['Parliamentary biography lists two sons and one daughter; education not verified here', 'https://d3u7ubx0okog7j.cloudfront.net/documents/LS_MPs_Bio_Profile_SDaZbHd.pdf#page=519'],
  'cr-patil': ['Parliamentary profile lists one son and three daughters; education not verified here', 'https://www.india.gov.in/directory/whos-who/ministers-details?house=loksabha&mpno=4452&p=lok-sabha-members']
};
const contextualEducation = {
  'bhupender-yadav': ['Unnamed adult daughter: degree from Parsons reported in 2021', ['United States']],
  'g-kishan-reddy': ['Vaishnavi and Tanmai: pursuing higher studies in 2024; institutions not stated', []]
};
export const ministers = rows.map(([id, name, portfolio], index) => ({
  id, name, portfolio, rank: index === 0 ? 'Prime Minister' : 'Cabinet Minister',
  familyStatus: familyContext[id]?.[0] || (noChildrenReported.has(id) ? 'No children reported in a July 2026 review' : null),
  familyStatusSource: familyContext[id]?.[1] || (noChildrenReported.has(id) ? scrollSource : null),
  contextEducation: contextualEducation[id]?.[0] || null,
  contextStudyCountries: contextualEducation[id]?.[1] || []
}));
export const roster = { asOf: '2026-07-25', source: rosterSource, ministers };

export const profiles = [
  {
    ministerId: 's-jaishankar', person: 'Dhruva Jaishankar', relation: 'Adult son',
    education: 'Macalester College (BA); Georgetown University (MA)',
    educationSource: 'https://docs.house.gov/meetings/FA/FA19/20251210/118737/HHRG-119-FA19-Bio-JaishankarD-20251210.pdf',
    settlement: null, foreignCitizenship: null,
    note: 'He described himself as an Indian citizen in 2025 congressional testimony. His Washington-based role does not establish where he is settled.',
    relationSource: 'https://docs.house.gov/meetings/FA/FA19/20251210/118737/HHRG-119-FA19-Wstate-JaishankarD-20251210.pdf'
  },
  {
    ministerId: 'jyotiraditya-scindia', person: 'Mahanaaryaman Scindia', relation: 'Adult son',
    education: 'Yale University (Political Science and Government)',
    educationSource: 'https://indianexpress.com/article/political-pulse/another-scindia-pads-up-mahanaaryaman-youngest-chief-mp-cricket-association-10225892/',
    settlement: null, foreignCitizenship: null,
    note: 'The article identifies him as an adult and documents completed education. It does not establish foreign settlement or citizenship.',
    relationSource: 'https://indianexpress.com/article/political-pulse/another-scindia-pads-up-mahanaaryaman-youngest-chief-mp-cricket-association-10225892/'
  },
  {
    ministerId: 'amit-shah', person: 'Jay Shah', relation: 'Adult son',
    education: 'Nirma University, Gujarat (Bachelor of Technology)',
    educationSource: 'https://indianexpress.com/article/india/amit-shah-son-sues-website-for-defamation-4882659/lite/',
    settlement: null, foreignCitizenship: null,
    note: 'The source reports the degree claimed in his court complaint. It does not establish foreign settlement or citizenship.',
    relationSource: 'https://indianexpress.com/article/india/amit-shah-son-sues-website-for-defamation-4882659/lite/'
  },
  {
    ministerId: 'rajnath-singh', person: 'Pankaj Singh', relation: 'Adult son',
    education: 'Dyal Singh College, University of Delhi (BCom); Amity University Noida (postgraduate diploma in management)',
    educationSource: 'https://ndtv.in/india/up-election-rajnath-singhs-son-pankaj-singh-contest-election-from-noida-read-profile-here-2729860',
    settlement: null, foreignCitizenship: null,
    note: 'NDTV reports both institutions and identifies him as Raj Nath Singh’s son. The report does not establish foreign residence or citizenship.',
    relationSource: 'https://indianexpress.com/article/political-pulse/rajnath-tied-up-lucknow-vote-in-son-pankajs-hands/'
  },
  {
    ministerId: 'rajnath-singh', person: 'Neeraj Singh', relation: 'Adult son',
    education: 'University of Leeds, United Kingdom (MBA)',
    educationSource: 'https://theprint.in/india/modi-govt-ministers-prefer-oxford-harvard-for-their-childrens-education-and-not-iit-iim/369180/',
    note: 'The degree was reported by ThePrint; a 2026 news profile also identifies him as a Leeds graduate. Residence and citizenship are not established.',
    relationSource: 'https://timesofindia.indiatimes.com/city/lucknow/neeraj-gets-organisational-berth-after-toiling-for-24-years-as-a-karyakarta/articleshow/132002941.cms'
  },
  {
    ministerId: 'nitin-gadkari', person: 'Sarang Gadkari', relation: 'Adult son',
    education: 'G. H. Raisoni College of Engineering (bachelor’s in civil engineering)',
    educationSource: 'https://www.manasindustry.com/pdf/AGM_Notice_2020.PDF',
    note: 'Education is stated in his company’s shareholder notice. No foreign residence or citizenship is established.',
    relationSource: 'https://indianexpress.com/article/india/latest-news/gadkaris-younger-son-sarang-weds-in-lowkey-affair/'
  },
  {
    ministerId: 'nitin-gadkari', person: 'Nikhil Gadkari', relation: 'Adult son',
    education: 'MBA; institution not specified in the cited company report',
    educationSource: 'https://financialfilings.com/filings/cian-agro-industries-infrastructure-limited/annual-report/2023/46300038/',
    note: 'The company report documents his qualification, not the place of study or any foreign status.',
    relationSource: 'https://indianexpress.com/article/india/for-wedding-of-nitin-gadkaris-daughter-50-chartered-flights-to-ferry-guests-to-nagpur/lite/'
  },
  {
    ministerId: 'jp-nadda', person: 'Harish Nadda', relation: 'Adult son',
    education: 'University of London, United Kingdom (law; master’s reported in 2019)',
    educationSource: scrollSource,
    note: 'The Indian Express independently reports that he studied law at the University of London. No foreign residence or citizenship is established.',
    relationSource: 'https://indianexpress.com/article/political-pulse/rebel-cloud-over-j-p-naddas-turf-in-himachal-here-comes-the-son-8251448/lite/'
  },
  {
    ministerId: 'shivraj-chouhan', person: 'Kartikeya Chouhan', relation: 'Adult son',
    education: 'University of Pennsylvania Law School, United States (postgraduate law degree, 2023)',
    educationSource: 'https://www.theweek.in/news/india/2023/05/23/madhya-pradesh-cm-chouhans-son-kartikeya-gets-into-war-of-words-with-congress.html',
    note: 'The report says he returned to India after completing the degree. No foreign settlement or citizenship is established.',
    relationSource: 'https://www.theweek.in/news/india/2023/05/23/madhya-pradesh-cm-chouhans-son-kartikeya-gets-into-war-of-words-with-congress.html'
  },
  {
    ministerId: 'shivraj-chouhan', person: 'Kunal Chouhan', relation: 'Adult son',
    education: 'New York University, United States (undergraduate degree, 2016)',
    educationSource: scrollSource,
    note: 'Reported completed education; no foreign settlement or citizenship is established.',
    relationSource: 'https://timesofindia.indiatimes.com/city/bhopal/former-mp-cm-shivraj-singh-chouhans-son-kunal-gets-engaged-in-bhopal/articleshow/110390386.cms'
  },
  {
    ministerId: 'nirmala-sitharaman', person: 'Vangmayi Parakala', relation: 'Adult daughter',
    education: 'Northwestern University Medill School, United States (master’s in journalism)',
    educationSource: 'https://theprint.in/india/modi-govt-ministers-prefer-oxford-harvard-for-their-childrens-education-and-not-iit-iim/369180/',
    note: 'ThePrint attributes the degree information to staff in the minister’s office. No foreign settlement or citizenship is established.',
    relationSource: 'https://www.financialexpress.com/life/lifestyle-who-is-vangmayi-parakala-the-low-profile-daughter-of-nirmala-sitharaman-know-about-her-education-career-and-more-3511232/lite/'
  },
  {
    ministerId: 's-jaishankar', person: 'Arjun Jaishankar', relation: 'Adult son',
    education: 'New York University, United States (BA, 2021)',
    educationSource: scrollSource,
    note: 'Scroll reports a completed degree. No foreign settlement or citizenship is established.',
    relationSource: 'https://societyachievers.com/external-affairs-minister-s-jaishankar-is-navigating-tricky-waters-and-making-india-proud/'
  },
  {
    ministerId: 'hd-kumaraswamy', person: 'Nikhil Kumaraswamy', relation: 'Adult son',
    education: 'Periyar University, India (bachelor’s in business administration)',
    educationSource: 'https://www.theweek.in/theweek/cover/2019/04/26/nikhil-kumaraswamy-reel-to-real.html',
    note: 'He is a public actor and politician. The cited profile does not establish foreign settlement or citizenship.',
    relationSource: 'https://www.theweek.in/theweek/cover/2019/04/26/nikhil-kumaraswamy-reel-to-real.html'
  },
  {
    ministerId: 'piyush-goyal', person: 'Dhruv Goyal', relation: 'Adult son',
    education: 'Harvard College (economics); Harvard Business School (MBA), United States',
    educationSource: 'https://fourlioncapital.com/team/',
    note: 'His employer profile confirms both degrees; Scroll identifies him as the minister’s son. No settled-country or citizenship claim is made.',
    relationSource: scrollSource
  },
  {
    ministerId: 'piyush-goyal', person: 'Radhika Goyal', relation: 'Adult daughter',
    education: 'University of Oxford, United Kingdom (BA and MSc); doctoral study at UC San Diego, United States',
    educationSource: 'https://quote.ucsd.edu/southasia/people/graduate-students/',
    note: 'The UC San Diego profile calls her a PhD candidate. This page does not infer that the degree is complete, or that she is settled abroad.',
    relationSource: scrollSource
  },
  {
    ministerId: 'jitan-ram-manjhi', person: 'Santosh Kumar Suman', relation: 'Adult son',
    education: 'University of Delhi (undergraduate and postgraduate degrees); Magadh University, Bodh Gaya (PhD, 2003)',
    educationSource: 'https://myneta.info/biharmlc/candidate.php?candidate_id=291',
    note: 'His election affidavit lists these qualifications. It does not establish foreign residence or citizenship.',
    relationSource: 'https://indianexpress.com/article/india/india-others/their-man-the-cm/lite/'
  },
  {
    ministerId: 'ashwini-vaishnaw', person: 'Tanya Vaishnav', relation: 'Adult daughter',
    education: 'Studied in the United Kingdom; institution not named in the cited report',
    educationSource: scrollSource,
    note: 'A PMO asset declaration says she was working and independent in 2021. The source does not establish residence or citizenship.',
    relationSource: 'https://www.pmindia.gov.in/wp-content/uploads/2021/09/Shri-Ashwini-Vaishnaw_1.pdf'
  },
  {
    ministerId: 'ashwini-vaishnaw', person: 'Rahul Vaishnav', relation: 'Adult son',
    education: 'Studied in the United Kingdom; institution not named in the cited report',
    educationSource: scrollSource,
    note: 'A PMO asset declaration says he was working and independent in 2021. The source does not establish residence or citizenship.',
    relationSource: 'https://www.pmindia.gov.in/wp-content/uploads/2021/09/Shri-Ashwini-Vaishnaw_1.pdf'
  },
  {
    ministerId: 'jyotiraditya-scindia', person: 'Ananya Raje Scindia', relation: 'Adult daughter',
    education: 'Rhode Island School of Design, United States (BFA, 2024)',
    educationSource: scrollSource,
    settlement: 'United States (reported residence)',
    settlementSource: 'https://www.808misc.com/',
    note: 'Her public design portfolio describes her as New York based. This is a country-of-residence report, not proof of permanent status or citizenship.',
    relationSource: 'https://www.financialexpress.com/life/lifestyle-meet-ananya-raje-scindia-the-princess-of-gwalior-and-daughter-of-jyotiraditya-scindia-and-princess-of-baroda-priyadarshini-raje-scindia-know-about-her-lifestyle-and-more-3247019/'
  },
  {
    ministerId: 'gajendra-shekhawat', person: 'Suhasini Shekhawat', relation: 'Adult daughter',
    education: 'University of Oxford, United Kingdom (diploma in advanced leadership)',
    educationSource: 'https://www.easternmirrornagaland.com/gajendra-singh-shekhawats-daughter-creates-record',
    note: 'The public report covers her sporting work and education. No foreign residence or citizenship is established.',
    relationSource: 'https://www.easternmirrornagaland.com/gajendra-singh-shekhawats-daughter-creates-record'
  },
  {
    ministerId: 'hardeep-puri', person: 'Himayani Puri', relation: 'Adult daughter',
    education: 'University of Pennsylvania, United States (Wharton BS and Engineering BAS)',
    educationSource: 'https://firstmanhattan.com/team/himayani-puri',
    settlement: 'United States (reported residence)',
    settlementSource: 'https://firstmanhattan.com/team/himayani-puri',
    note: 'Her employer biography reports that she lives in the United States. It does not establish permanent immigration status or citizenship.',
    relationSource: 'https://www.pmindia.gov.in/wp-content/uploads/2024/07/Sh.-Hardeep-S-Puri.pdf#page=3'
  },
  {
    ministerId: 'hardeep-puri', person: 'Tilottama Puri', relation: 'Adult daughter',
    education: 'University of Warwick (LLB); University College London (LLM), United Kingdom',
    educationSource: 'https://static1.squarespace.com/static/547e1c72e4b02f3861ce8af3/t/5a8b95959140b7effc568f76/1519097238351/NGOCSD-NY%2B2-28-18%2BPhotos%2B%26%2BBios%2B-%2BA2a.pdf',
    note: 'The conference biography documents degrees and professional work. No foreign residence or citizenship is established.',
    relationSource: 'https://timesofindia.indiatimes.com/education/web-stories/10-politicians-whose-children-pursued-higher-education-abroad/photostory/114432729.cms'
  },
  {
    ministerId: 'mansukh-mandaviya', person: 'Disha Mandaviya', relation: 'Adult daughter',
    education: 'Vadodara Medical College, India (MBBS student in 2021)',
    educationSource: 'https://timesofindia.indiatimes.com/city/ahmedabad/mandaviyas-daughter-serves-at-covid-hospital/articleshow/82264407.cms',
    note: 'This is a historical 2021 study report, not a claim about her current institution or location.',
    relationSource: 'https://timesofindia.indiatimes.com/city/ahmedabad/mandaviyas-daughter-serves-at-covid-hospital/articleshow/82264407.cms'
  }
];

// Countries are recorded separately from institution names. A qualification
// without a named location does not establish where the person studied.
const studyCountriesByPerson = {
  'Dhruva Jaishankar': ['United States'],
  'Mahanaaryaman Scindia': ['United States'],
  'Jay Shah': ['India'],
  'Pankaj Singh': ['India'],
  'Neeraj Singh': ['United Kingdom'],
  'Sarang Gadkari': ['India'],
  'Nikhil Gadkari': [],
  'Harish Nadda': ['United Kingdom'],
  'Kartikeya Chouhan': ['United States'],
  'Kunal Chouhan': ['United States'],
  'Vangmayi Parakala': ['United States'],
  'Arjun Jaishankar': ['United States'],
  'Nikhil Kumaraswamy': ['India'],
  'Dhruv Goyal': ['United States'],
  'Radhika Goyal': ['United Kingdom', 'United States'],
  'Santosh Kumar Suman': ['India'],
  'Tanya Vaishnav': ['United Kingdom'],
  'Rahul Vaishnav': ['United Kingdom'],
  'Ananya Raje Scindia': ['United States'],
  'Suhasini Shekhawat': ['United Kingdom'],
  'Himayani Puri': ['United States'],
  'Tilottama Puri': ['United Kingdom'],
  'Disha Mandaviya': ['India']
};

for (const profile of profiles) {
  profile.studyCountries = studyCountriesByPerson[profile.person];
  profile.residenceCountry = profile.settlement ? 'United States' : null;
}
