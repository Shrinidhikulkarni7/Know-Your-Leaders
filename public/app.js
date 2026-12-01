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
const profileCount = id => data.profiles.filter(p => p.ministerId === id).length;

function sourceLink(label, url) {
  const a = el('a', '', label);
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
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
      profile?.studyCountries.join(' '), profile?.residenceCountry
    ];
    return !query || fields.filter(Boolean).join(' ').toLowerCase().includes(query);
  });
  const ministers = new Set(visible.map(row => row.minister.id)).size;
  $('#resultCount').textContent = visible.length + (visible.length === 1 ? ' record' : ' records') + ' · ' + ministers + (ministers === 1 ? ' minister' : ' ministers');
  if (!visible.length) {
    const row = el('tr');
    const cell = el('td', 'table-empty', 'No records match these filters.');
    cell.colSpan = 7;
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
    const residenceCell = el('td', profile?.residenceCountry ? '' : 'unknown-cell', profile?.residenceCountry || 'Not verified');
    const citizenshipCell = el('td', profile?.foreignCitizenship ? '' : 'unknown-cell', profile?.foreignCitizenship || 'Not verified');
    const sourceCell = el('td', 'table-sources');
    if (profile) {
      sourceCell.append(sourceLink('Education', profile.educationSource));
      if (profile.relationSource !== profile.educationSource) sourceCell.append(sourceLink('Relationship', profile.relationSource));
      if (profile.settlementSource) sourceCell.append(sourceLink('Residence', profile.settlementSource));
      if (profile.citizenshipSource) sourceCell.append(sourceLink('Citizenship', profile.citizenshipSource));
    } else if (minister.familyStatusSource) sourceCell.append(sourceLink('Family context', minister.familyStatusSource));
    row.append(ministerCell, personCell, educationCell, studyCell, residenceCell, citizenshipCell, sourceCell);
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
    factRow('Study country', (profile?.studyCountries || minister.contextStudyCountries).join(', ')),
    factRow('Reported residence', profile?.settlement),
    factRow('Foreign citizenship', profile?.foreignCitizenship)
  );
  record.append(facts);
  if (profile?.note) record.append(el('p', 'detail-note', profile.note));
  panel.append(record);

  const sources = detailSection('Sources');
  const sourceList = el('ul', 'source-list');
  if (profile) {
    sourceList.append(sourceItem('Education source', profile.educationSource));
    if (profile.relationSource !== profile.educationSource) sourceList.append(sourceItem('Relationship source', profile.relationSource));
    if (profile.settlementSource) sourceList.append(sourceItem('Residence source', profile.settlementSource));
    if (profile.citizenshipSource) sourceList.append(sourceItem('Citizenship source', profile.citizenshipSource));
  } else if (minister.familyStatusSource) sourceList.append(sourceItem('Family context source', minister.familyStatusSource));
  sources.append(sourceList);
  if (data.communityEnabled !== false) {
    const suggest = el('button', 'detail-submit', 'Suggest a source or correction');
    suggest.type = 'button';
    suggest.addEventListener('click', openSubmit);
    sources.append(suggest);
  }
  panel.append(sources);

  const method = detailSection('Reading this record');
  method.append(el('p', 'method-note', 'A study country does not establish where a person is settled. Foreign citizenship needs its own direct evidence. “Not verified” is not a negative claim.'));
  panel.append(method);

  const publishedEvidence = data.published.filter(p => p.type === 'evidence' && p.ministerId === selected);
  if (publishedEvidence.length) {
    const community = detailSection('Community sources');
    for (const post of publishedEvidence) {
      const item = el('div', 'community-item');
      item.append(el('strong', '', post.person + ' · ' + post.field), el('p', '', post.claim), sourceLink('Read submitted source', post.source));
      community.append(item);
    }
    panel.append(community);
  }

  if (data.communityEnabled === false) return;
  const discussion = detailSection('Discussion (moderated)');
  const comments = data.published.filter(p => p.type === 'comment' && p.ministerId === selected);
  if (!comments.length) discussion.append(el('p', 'discussion-empty', 'No reviewed comments yet. Add a question or correction for review.'));
  for (const post of comments) {
    const item = el('div', 'comment');
    item.append(el('strong', '', post.name), el('p', '', post.comment));
    discussion.append(item);
  }
  const form = el('form', 'comment-form');
  const name = el('input');
  name.name = 'name'; name.placeholder = 'Your name (optional)'; name.maxLength = 60;
  const comment = el('input');
  comment.name = 'comment'; comment.placeholder = 'Ask a question or suggest a correction'; comment.required = true; comment.minLength = 10; comment.maxLength = 600;
  const send = el('button', '', 'Post for review'); send.type = 'submit';
  form.append(name, comment, send);
  const status = el('p', 'form-message');
  status.setAttribute('role', 'status');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    try {
      const result = await post('/api/comment', { ministerId: selected, name: name.value, comment: comment.value });
      status.textContent = result.message;
      comment.value = '';
    } catch (error) { status.textContent = error.message; }
  });
  discussion.append(form, status);
  panel.append(discussion);
}

async function post(url, body, token) {
  const headers = { 'content-type': 'application/json' };
  if (token) headers['x-admin-token'] = token;
  const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Request failed');
  return result;
}
function openSubmit() {
  $('#submitMinister').value = selected;
  $('#submitMessage').textContent = '';
  $('#submitDialog').showModal();
}
async function loadPending() {
  const token = $('#adminToken').value.trim();
  const response = await fetch('/api/pending', { headers: { 'x-admin-token': token } });
  const pending = await response.json();
  if (!response.ok) throw new Error(pending.error || 'Could not load queue');
  const list = $('#pendingList');
  list.replaceChildren();
  if (!pending.length) list.append(el('p', '', 'Queue is empty.'));
  for (const entry of pending) {
    const box = el('div', 'pending-item');
    const minister = data.roster.ministers.find(m => m.id === entry.ministerId);
    box.append(el('strong', '', (entry.type === 'evidence' ? 'Evidence' : 'Comment') + ' · ' + (minister?.name || entry.ministerId)));
    if (entry.type === 'evidence') box.append(el('p', '', entry.person + ' · ' + entry.field + ': ' + entry.claim), sourceLink('Open source', entry.source));
    else box.append(el('p', '', entry.name + ': ' + entry.comment));
    const actions = el('div', 'pending-actions');
    for (const action of ['approve', 'reject']) {
      const button = el('button', action === 'reject' ? 'reject' : '', action === 'approve' ? 'Approve' : 'Reject');
      button.type = 'button';
      button.addEventListener('click', async () => {
        try { await post('/api/moderate', { id: entry.id, action }, token); await refresh(); await loadPending(); $('#reviewMessage').textContent = 'Review saved.'; }
        catch (error) { $('#reviewMessage').textContent = error.message; }
      });
      actions.append(button);
    }
    box.append(actions);
    list.append(box);
  }
  const publishedList = $('#publishedList');
  publishedList.replaceChildren();
  if (!data.published.length) publishedList.append(el('p', '', 'No community posts published.'));
  for (const item of data.published) {
    const box = el('div', 'pending-item');
    const minister = data.roster.ministers.find(m => m.id === item.ministerId);
    box.append(el('strong', '', (item.type === 'evidence' ? 'Evidence' : 'Comment') + ' · ' + (minister?.name || item.ministerId)));
    box.append(el('p', '', item.type === 'evidence' ? item.person + ': ' + item.claim : item.name + ': ' + item.comment));
    const remove = el('button', 'reject', 'Remove');
    remove.type = 'button';
    remove.addEventListener('click', async () => {
      try { await post('/api/moderate', { id: item.id, action: 'remove' }, token); await refresh(); await loadPending(); $('#reviewMessage').textContent = 'Published item removed.'; }
      catch (error) { $('#reviewMessage').textContent = error.message; }
    });
    const actions = el('div', 'pending-actions');
    actions.append(remove); box.append(actions); publishedList.append(box);
  }
}
async function refresh() {
  const response = await fetch('/api/data');
  if (!response.ok) throw new Error('Could not load directory');
  data = await response.json();
  const communityEnabled = data.communityEnabled !== false;
  document.querySelectorAll('[data-community]').forEach(node => { node.hidden = !communityEnabled; });
  $('#communityNotice').hidden = communityEnabled;
  $('#coverageMinisters').textContent = data.roster.ministers.length;
  $('#coverageProfiles').textContent = data.profiles.length;
  $('#coverageResidence').textContent = data.profiles.filter(p => p.residenceCountry).length;
  $('#rosterLink').href = data.roster.source;
  const select = $('#submitMinister');
  select.replaceChildren();
  for (const minister of data.roster.ministers) {
    const option = el('option', '', minister.name);
    option.value = minister.id;
    select.append(option);
  }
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
$('#heroContribute').addEventListener('click', openSubmit);
$('#footerContribute').addEventListener('click', openSubmit);
function openReview() { $('#reviewMessage').textContent = ''; $('#reviewDialog').showModal(); }
$('#openReview').addEventListener('click', openReview);
$('#footerReview').addEventListener('click', openReview);
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
$('#submitForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  try {
    const result = await post('/api/submit', Object.fromEntries(new FormData(form)));
    $('#submitMessage').textContent = result.message;
    form.reset();
    $('#submitMinister').value = selected;
  } catch (error) { $('#submitMessage').textContent = error.message; }
});
$('#loadPending').addEventListener('click', async () => {
  try { await loadPending(); $('#reviewMessage').textContent = ''; }
  catch (error) { $('#reviewMessage').textContent = error.message; }
});
refresh().catch(() => {
  const row = el('tr');
  const cell = el('td', 'table-empty', 'Could not load the directory. Refresh the page.');
  cell.colSpan = 7;
  row.append(cell);
  $('#recordRows').replaceChildren(row);
});
