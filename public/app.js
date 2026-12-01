let data;
let selected = 's-jaishankar';
let selectedPerson = 'Dhruva Jaishankar';
let filter = 'all';

const $ = selector => document.querySelector(selector);
const el = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
};

function sourceLink(label, url) {
  const a = el('a', '', label);
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}

function renderCountrySummary() {
  const counts = new Map();
  let unverified = 0;
  let multiple = 0;
  for (const profile of data.profiles) {
    const countries = [...new Set(profile.studyCountries)];
    if (!countries.length) unverified++;
    if (countries.length > 1) multiple++;
    for (const country of countries) counts.set(country, (counts.get(country) || 0) + 1);
  }

  const entries = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const max = entries[0]?.[1] || 1;
  const list = $('#countryBreakdown');
  list.replaceChildren();
  for (const [country, count] of entries) {
    const item = el('div', 'country-item');
    const label = el('div', 'country-item-label');
    label.append(el('span', '', country), el('strong', '', String(count)));
    const track = el('div', 'country-track');
    track.setAttribute('aria-hidden', 'true');
    const bar = el('span', 'country-bar');
    bar.style.width = `${Math.round(count / max * 100)}%`;
    track.append(bar);
    item.append(label, track);
    list.append(item);
  }
  const notes = [];
  if (multiple) notes.push(`${multiple} ${multiple === 1 ? 'profile lists' : 'profiles list'} more than one country`);
  if (unverified) notes.push(`${unverified} ${unverified === 1 ? 'profile has' : 'profiles have'} no verified study country`);
  $('#countrySummaryNote').textContent = notes.length ? `${notes.join('; ')}. Each profile is counted once per country.` : 'Each profile is counted once per country.';
}

function records() {
  const rows = [];
  const featured = ['s-jaishankar', 'rajnath-singh', 'g-kishan-reddy', 'amit-shah', 'jyotiraditya-scindia', 'piyush-goyal'];
  const ministers = [...data.roster.ministers].sort((a, b) => {
    const aRank = featured.indexOf(a.id);
    const bRank = featured.indexOf(b.id);
    if (aRank !== -1 || bRank !== -1) return (aRank === -1 ? featured.length : aRank) - (bRank === -1 ? featured.length : bRank);
    return 0;
  });
  for (const minister of ministers) {
    const profiles = data.profiles.filter(p => p.ministerId === minister.id);
    if (profiles.length) profiles.forEach(profile => rows.push({ minister, profile }));
    else rows.push({ minister, profile: null });
  }
  return rows;
}

function renderTable() {
  const query = $('#search').value.toLowerCase().trim();
  const country = $('#countryFilter').value;
  const body = $('#recordRows');
  body.replaceChildren();
  const visible = records().filter(({ minister, profile }) => {
    if (filter === 'documented' && !profile) return false;
    if (filter === 'gaps' && (profile || /no children|only young children/i.test(minister.familyStatus || ''))) return false;
    const countries = profile ? profile.studyCountries : minister.contextStudyCountries;
    if (country !== 'all') {
      if (country === 'unknown' && countries.length) return false;
      if (country !== 'unknown' && !countries.includes(country)) return false;
    }
    const fields = [
      minister.name, minister.portfolio, minister.familyStatus, minister.contextEducation,
      minister.contextStudyCountries.join(' '), profile?.person, profile?.education,
      profile?.studyCountries.join(' ')
    ];
    return !query || fields.filter(Boolean).join(' ').toLowerCase().includes(query);
  });
  const ministers = new Set(visible.map(row => row.minister.id)).size;
  $('#resultCount').textContent = visible.length + (visible.length === 1 ? ' record' : ' records') + ' · ' + ministers + (ministers === 1 ? ' minister' : ' ministers');
  if (!visible.length) {
    const row = el('tr');
    const cell = el('td', 'table-empty', 'No records match these filters.');
    cell.colSpan = 5;
    row.append(cell);
    body.append(row);
    return;
  }
  for (const { minister, profile } of visible) {
    const current = minister.id === selected && (profile?.person || null) === selectedPerson;
    const row = el('tr', current ? 'is-selected' : '');
    const select = () => {
      selected = minister.id;
      selectedPerson = profile?.person || null;
      renderTable();
      renderDetail();
      if (window.innerWidth <= 1250) $('#detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const ministerCell = el('td');
    const ministerButton = el('button', 'table-minister', minister.name);
    ministerButton.type = 'button';
    ministerButton.setAttribute('aria-label', 'Show record for ' + minister.name + (profile ? ' and ' + profile.person : ''));
    ministerButton.addEventListener('click', select);
    ministerCell.append(ministerButton, el('small', 'table-ministry', minister.rank === 'Prime Minister' ? 'Prime Minister' : minister.portfolio));

    const personCell = el('td');
    if (profile) {
      const personButton = el('button', 'table-person', profile.person);
      personButton.type = 'button';
      personButton.addEventListener('click', select);
      personCell.append(personButton, el('small', 'person-relation', profile.relation));
    } else {
      const context = minister.familyStatus || 'No sourced adult profile';
      const status = /no children/i.test(context) ? 'No children reported' : /only young children/i.test(context) ? 'Young children' : 'Research gap';
      const contextLine = el('small', 'gap-context', context);
      contextLine.title = context;
      personCell.append(el('span', 'gap-label', status), contextLine);
    }

    const education = profile?.education || minister.contextEducation;
    const educationCell = el('td', education ? 'education-cell' : 'unknown-cell');
    if (education) {
      educationCell.title = education;
      educationCell.append(el('span', '', education));
    } else educationCell.textContent = 'Not verified';
    const countries = profile ? profile.studyCountries : minister.contextStudyCountries;
    const studyCell = el('td', countries.length ? '' : 'unknown-cell', countries.length ? countries.join(', ') : 'Not verified');
    const sourceCell = el('td', 'table-sources');
    if (profile) {
      sourceCell.append(sourceLink('Education', profile.educationSource));
      if (profile.relationSource !== profile.educationSource) sourceCell.append(sourceLink('Relationship', profile.relationSource));
    } else if (minister.familyStatusSource) sourceCell.append(sourceLink('Family context', minister.familyStatusSource));
    row.append(ministerCell, personCell, educationCell, studyCell, sourceCell);
    body.append(row);
  }
}

function factRow(label, value) {
  const row = el('div');
  row.append(el('dt', '', label), el('dd', value ? '' : 'unknown', value || 'Not verified'));
  return row;
}
function detailSection(title) {
  const section = el('section', 'detail-section');
  section.append(el('h3', '', title));
  return section;
}
function sourceItem(label, url) {
  const item = el('li');
  item.append(sourceLink(label, url));
  return item;
}
function renderDetail() {
  const minister = data.roster.ministers.find(m => m.id === selected);
  const profile = data.profiles.find(p => p.ministerId === selected && p.person === selectedPerson);
  const panel = $('#detail');
  panel.replaceChildren();

  const heading = el('div', 'detail-heading');
  heading.append(el('h2', '', minister.name), el('p', '', minister.rank === 'Prime Minister' ? 'Prime Minister of India' : 'Minister of ' + minister.portfolio));
  panel.append(heading);

  const record = detailSection(profile ? 'Adult child profile' : 'Family context');
  if (profile) {
    const person = el('p', 'detail-person', profile.person);
    person.append(el('span', 'detail-relation', profile.relation));
    record.append(person);
  } else record.append(el('p', 'detail-context', minister.familyStatus || 'No sourced adult profile is available for this minister.'));
  const facts = el('dl', 'fact-list');
  facts.append(
    factRow('Education', profile?.education || minister.contextEducation),
    factRow('Study country', (profile?.studyCountries || minister.contextStudyCountries).join(', '))
  );
  record.append(facts);
  panel.append(record);

  const sources = detailSection('Sources');
  const sourceList = el('ul', 'source-list');
  if (profile) {
    sourceList.append(sourceItem('Education source', profile.educationSource));
    if (profile.relationSource !== profile.educationSource) sourceList.append(sourceItem('Relationship source', profile.relationSource));
  } else if (minister.familyStatusSource) sourceList.append(sourceItem('Family context source', minister.familyStatusSource));
  sources.append(sourceList);
  panel.append(sources);
}

async function refresh() {
  const response = await fetch('/api/data');
  if (!response.ok) throw new Error('Could not load directory');
  data = await response.json();
  $('#coverageMinisters').textContent = data.roster.ministers.length;
  $('#coverageProfiles').textContent = data.profiles.length;
  $('#rosterLink').href = data.roster.source;
  renderCountrySummary();
  renderTable();
  renderDetail();
}

$('#search').addEventListener('input', renderTable);
$('#countryFilter').addEventListener('change', renderTable);
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.filter;
  document.querySelectorAll('.filter').forEach(item => item.classList.toggle('active', item === button));
  renderTable();
}));
refresh().catch(() => {
  const row = el('tr');
  const cell = el('td', 'table-empty', 'Could not load the directory. Refresh the page.');
  cell.colSpan = 5;
  row.append(cell);
  $('#recordRows').replaceChildren(row);
});
