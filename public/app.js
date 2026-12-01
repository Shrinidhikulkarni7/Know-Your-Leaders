let data;
let selected = null;
let selectedPerson = null;
let filter = 'documented';
let shown = 80;
const $ = selector => document.querySelector(selector);
const el = (tag, className = '', content) => {
  const node = document.createElement(tag);
  node.className = className;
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
    const countries = [...new Set(profile.studyCountries || [])];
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
function allRows() {
  const profilesById = new Map();
  for (const profile of data.profiles) {
    const list = profilesById.get(profile.ministerId) || [];
    list.push(profile);
    profilesById.set(profile.ministerId, list);
  }
  return data.leaders.flatMap(leader => {
    const matches = profilesById.get(leader.id);
    return matches?.length ? matches.map(profile => ({ leader, profile })) : [{ leader, profile: null }];
  });
}
function filteredRows() {
  const query = $('#search').value.toLowerCase().trim();
  const country = $('#countryFilter').value;
  const category = $('#categoryFilter').value;
  const state = $('#stateFilter').value;
  const party = $('#partyFilter').value;
  const rows = allRows().filter(({ leader, profile }) => {
    if (category !== 'all' && leader.category !== category) return false;
    if (state !== 'all' && leader.state !== state) return false;
    if (party !== 'all' && leader.party !== party) return false;
    if (filter === 'documented' && !profile) return false;
    const countries = profile?.studyCountries || leader.contextStudyCountries || [];
    if (country !== 'all' && (country === 'unknown' ? countries.length : !countries.includes(country))) return false;
    const terms = [leader.name, leader.role, leader.portfolio, leader.party, leader.state, leader.period,
      leader.familyStatus, leader.contextEducation, profile?.person, profile?.education, countries.join(' ')];
    return !query || terms.filter(Boolean).join(' ').toLowerCase().includes(query);
  });
  if (filter === 'documented') rows.sort((a, b) => a.leader.name.localeCompare(b.leader.name) || a.profile.person.localeCompare(b.profile.person));
  return rows;
}
function roleLine(leader) {
  const office = leader.category === 'Union Cabinet' && leader.portfolio && leader.role !== 'Prime Minister'
    ? `Minister of ${leader.portfolio}` : leader.role;
  const place = leader.state ? ` · ${leader.state}` : '';
  const party = leader.party ? ` · ${leader.party}` : '';
  return `${office}${place}${party}`;
}
function renderTable() {
  if (!data) return;
  const visible = filteredRows();
  const body = $('#recordRows');
  body.replaceChildren();
  const unique = new Set(visible.map(row => row.leader.name.toLowerCase())).size;
  const noun = filter === 'documented' ? 'adult profiles' : 'office records';
  $('#directoryTitle').textContent = filter === 'documented' ? 'Adult education records' : 'Leader index';
  $('#resultCount').textContent = `${visible.length} ${noun} · ${unique} leaders`;
  $('#loadMore').hidden = visible.length <= shown;
  if (!visible.length) {
    const row = el('tr');
    const cell = el('td', 'table-empty', 'No records match these filters.');
    cell.colSpan = 5;
    row.append(cell);
    body.append(row);
    return;
  }
  const fragment = document.createDocumentFragment();
  for (const { leader, profile } of visible.slice(0, shown)) {
    const current = leader.id === selected && (profile?.person || null) === selectedPerson;
    const row = el('tr', current ? 'is-selected' : '');
    const select = () => {
      selected = leader.id;
      selectedPerson = profile?.person || null;
      renderTable();
      renderDetail();
      if (window.innerWidth <= 1250) $('#detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const leaderCell = el('td');
    const button = el('button', 'table-minister', leader.name);
    button.type = 'button';
    button.setAttribute('aria-label', `Show record for ${leader.name}${profile ? ' and ' + profile.person : ''}`);
    button.addEventListener('click', select);
    leaderCell.append(button, el('small', 'table-ministry', roleLine(leader)), el('small', 'table-period', leader.period));
    const personCell = el('td');
    if (profile) {
      const personButton = el('button', 'table-person', profile.person);
      personButton.type = 'button';
      personButton.addEventListener('click', select);
      personCell.append(personButton, el('small', 'person-relation', profile.relation));
    } else {
      const context = leader.familyStatus || 'No sourced adult-child education profile';
      const status = /no children/i.test(context) ? 'No children reported' : /only young children/i.test(context) ? 'Young children' : 'No profile verified';
      const contextLine = el('small', 'gap-context', context);
      contextLine.title = context;
      personCell.append(el('span', 'gap-label', status), contextLine);
    }
    const education = profile?.education || leader.contextEducation;
    const educationCell = el('td', education ? 'education-cell' : 'unknown-cell');
    if (education) {
      educationCell.title = education;
      educationCell.append(el('span', '', education));
    } else educationCell.textContent = 'Not verified';
    const countries = profile?.studyCountries || leader.contextStudyCountries || [];
    const studyCell = el('td', countries.length ? '' : 'unknown-cell', countries.length ? countries.join(', ') : 'Not verified');
    const sources = el('td', 'table-sources');
    sources.append(sourceLink(leader.sourceLabel || 'Office', leader.source));
    if (profile) {
      sources.append(sourceLink('Education', profile.educationSource));
      if (profile.relationSource !== profile.educationSource) sources.append(sourceLink('Relationship', profile.relationSource));
    } else if (leader.familyStatusSource) sources.append(sourceLink('Family context', leader.familyStatusSource));
    row.append(personCell, leaderCell, educationCell, studyCell, sources);
    fragment.append(row);
  }
  body.append(fragment);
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
  if (!data) return;
  const panel = $('#detail');
  const leader = data.leaders.find(item => item.id === selected);
  if (!leader) {
    panel.replaceChildren(el('p', 'detail-context', 'Select a record to see its sources.'));
    return;
  }
  const profile = data.profiles.find(item => item.ministerId === leader.id && item.person === selectedPerson);
  panel.replaceChildren();
  const heading = el('div', 'detail-heading');
  if (profile) {
    heading.append(el('h2', '', profile.person), el('p', '', `${profile.relation} of ${leader.name}`));
  } else heading.append(el('h2', '', leader.name));
  heading.append(el('p', '', roleLine(leader)), el('p', 'detail-period', leader.period));
  panel.append(heading);
  const record = detailSection(profile ? 'Education' : 'Family context');
  if (!profile) record.append(el('p', 'detail-context', leader.familyStatus || 'No sourced adult-child education profile is available for this leader.'));
  const facts = el('dl', 'fact-list');
  facts.append(factRow('Education', profile?.education || leader.contextEducation),
    factRow('Study country', (profile?.studyCountries || leader.contextStudyCountries || []).join(', ')));
  record.append(facts);
  panel.append(record);
  const sources = detailSection('Sources');
  const list = el('ul', 'source-list');
  list.append(sourceItem(`${leader.sourceLabel || 'Office'}${leader.sourceDate ? ' · ' + leader.sourceDate : ''}`, leader.source));
  if (profile) {
    list.append(sourceItem('Education source', profile.educationSource));
    if (profile.relationSource !== profile.educationSource) list.append(sourceItem('Relationship source', profile.relationSource));
  } else if (leader.familyStatusSource) list.append(sourceItem('Family context source', leader.familyStatusSource));
  sources.append(list);
  panel.append(sources);
}
async function refresh() {
  const response = await fetch('/api/data');
  if (!response.ok) throw new Error('Could not load directory');
  data = await response.json();
  $('#coverageMinisters').textContent = data.leaders.length;
  $('#coverageProfiles').textContent = data.profiles.length;
  $('#coverageLeaders').textContent = new Set(data.profiles.map(item => item.ministerId)).size;
  const states = [...new Set(data.leaders.map(item => item.state).filter(Boolean))].sort();
  $('#stateFilter').append(...states.map(state => {
    const option = el('option', '', state);
    option.value = state;
    return option;
  }));
  const parties = [...new Set(data.leaders.map(item => item.party).filter(Boolean))].sort();
  $('#partyFilter').append(...parties.map(party => {
    const option = el('option', '', party);
    option.value = party;
    return option;
  }));
  const countries = [...new Set(data.profiles.flatMap(item => item.studyCountries || []))].sort();
  $('#countryFilter').append(...countries.map(country => {
    const option = el('option', '', country);
    option.value = country;
    return option;
  }));
  const unknown = el('option', '', 'Not verified');
  unknown.value = 'unknown';
  $('#countryFilter').append(unknown);
  renderCountrySummary();
  const first = filteredRows()[0];
  selected = first?.leader.id || null;
  selectedPerson = first?.profile?.person || null;
  renderTable();
  renderDetail();
}
function resetAndRender() {
  shown = 80;
  const rows = filteredRows();
  if (!rows.some(row => row.leader.id === selected && (row.profile?.person || null) === selectedPerson)) {
    selected = rows[0]?.leader.id || null;
    selectedPerson = rows[0]?.profile?.person || null;
  }
  renderTable();
  renderDetail();
}
$('#search').addEventListener('input', resetAndRender);
for (const selector of ['#countryFilter', '#categoryFilter', '#stateFilter', '#partyFilter']) $(selector).addEventListener('change', resetAndRender);
$('#loadMore').addEventListener('click', () => { shown += 80; renderTable(); });
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.filter;
  document.querySelectorAll('.filter').forEach(item => item.classList.toggle('active', item === button));
  resetAndRender();
}));
refresh().catch(() => {
  const row = el('tr');
  const cell = el('td', 'table-empty', 'Could not load the directory. Refresh the page.');
  cell.colSpan = 5;
  row.append(cell);
  $('#recordRows').replaceChildren(row);
});
