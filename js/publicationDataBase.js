function simpligyFirstNameSingleWordWithHyphen(firstName) {
    return firstName.split("-").map(part => part.charAt(0) + ".").join("-");
}

function simplifyFirstName(firstName) {
    return firstName.split(/\s+/).map(part => simpligyFirstNameSingleWordWithHyphen(part)).join(" ");
}

function formatAuthorSingle(author, fullName) {
    if (fullName) {
        if (author === "Yefan Zhi") return "<u><i>Yefan Zhi</i></u>"
        return author.replace("|", " ");
    } else {
        if (author === "Yefan Zhi") return "<u><i>Y. Zhi</i></u>"

        var sep = author.lastIndexOf("|");
        if (sep === -1) sep = author.lastIndexOf(" ");
        var firstName = author.slice(0, sep);
        var lastName = author.slice(sep + 1);
        return simplifyFirstName(firstName) + " " + lastName;
    }
}

function formatAuthors(authorString, fullNames) {
    var authors = authorString.split(", ");
    var tail = "";
    if (!fullNames && authors.length > 5) {
        authors = authors.slice(0, 5);
        tail = " et al.";
    }
    return authors.map(author => formatAuthorSingle(author, fullNames)).join(", ") + tail;
}

function renderItem(pub, fullNames) {
    var authorsShort = formatAuthors(pub.authors, false);
    var authorsFull = formatAuthors(pub.authors, true);
    var shortDisplay = fullNames ? "none" : "inline";
    var fullDisplay = fullNames ? "inline" : "none";

    var venues = [];
    if (pub.venue) venues.push(pub.venue);
    if (pub.year && typeof pub.year === 'number') venues.push(pub.year);
    if (pub.venue_note) venues.push(pub.venue_note);

    var notes = [];
    if (pub.address) notes.push(pub.address);
    if (pub.note) notes.push(pub.note);
    if (pub.highlight_note) notes.push(`<span class="hl">${pub.highlight_note}</span>`);
    var note = notes.join(", ");
    if (note) venues.push(`<i>${note}</i>`);

    var c1 = (venues.length === 0) ? "" : venues.join(" ");

    var links = [];

    var parts = [];
    for (var i = 0; i < pub.links.length; i++) {
        var obj = pub.links[i];
        for (var key in obj) {
            if (obj.hasOwnProperty(key)) {
                // var isProjectPage = key.trim().toLowerCase() === "project page";
                // var className = isProjectPage ? ' class="project-page-link"' : "";
                // parts.push(`<a href="${obj[key]}"${className}>[${key}]</a>`);
                parts.push(`<a href="${obj[key]}">[${key}]</a>`);
            }
        }
    }

    // Copy the bibtex string to the clipboard when clicking the bibtex link
    if (pub.bibtex) {
        parts.push(`<a href="#" onclick="navigator.clipboard.writeText(\`${pub.bibtex}\`); alert('BibTeX copied to clipboard!'); return false;">[BibTeX]</a>`);
    }

    var linksStr = parts.join(" ");
    if (linksStr) {
        c1 += ` ${linksStr}`;
    }

    var shortTitleWords = pub.title.replace(':', '').split(' ').slice(0, 5);
    var anchorId = shortTitleWords.join("");
    // <img src="/index/${shortTitleWords.join(' ')}.jpg" alt="${pub.title}"/>
    // 论文图片已移至 publications 目录；research 页面也调用此函数，因此使用绝对路径
    // Publication images moved to the publications folder; absolute path because the research page also uses this function
    var imageSrc = `/publications/${shortTitleWords.join(' ')}.jpg`;
    return `<!-- id=${pub.id} type_key=${pub.type_key} -->
<div class="image-text-container" id="${anchorId}">
<div>
<img src="${imageSrc}" alt="${pub.title}"/>
</div>
<div><p><strong>${pub.title}</strong><br><span class="authors-short" style="display:${shortDisplay};">${authorsShort}</span><span class="authors-full" style="display:${fullDisplay};">${authorsFull}</span><br><span class="c1">${c1}</span></p>
</div>
</div>`;
}


async function loadData() {
    // If your site is under /blog/, DO NOT start with a leading slash
    const res = await fetch('/publications.json');
    const db = await res.json();
    return db.publications || [];
}


async function loadResearchData() {
    // If your site is under /blog/, DO NOT start with a leading slash
    const res = await fetch('/research.json');
    const db = await res.json();
    return db.research || [];
}

async function showByFeatured(fullNameSwitch) {
    await showByKey(fullNameSwitch, 'featured', ["Representative Works", "Featured", "Other Publications"]);
}

async function showByYear(fullNameSwitch) {
    await showByKey(fullNameSwitch, 'year', ["Under Review"]);
}

async function showByTopic(fullNameSwitch) {
    await showByKey(fullNameSwitch, "topic", ["3D Concrete Printing", "Structural Systems by 3D Concrete Printing", "Polyhedral Graphic Statics", "Multi-Material Extrusion", "Data-Driven Design"]);
}

async function showByType(fullNameSwitch) {
    await showByKey(fullNameSwitch, "type", ["Under Review", "Preprints", "Journal Papers (Peer-Reviewed)", "Conference Papers (Peer-Reviewed)", "Book Chapters"]);
}

async function showByRole(fullNameSwitch) {
    await showByKey(fullNameSwitch, "role", ["As First Author", "As Major Contributor", "As Supporting Author"]);
}

async function showByVenue(fullNameSwitch) {
    await showByKey(fullNameSwitch, "venue_full", ["Under Review", "Preprint"], ["Book Chapters"], false);
}

async function showByKey(fullNameSwitch, keyString, defaultKeys, lastKeys = [], keyReverse = true) {

    const container = document.getElementById('research-list');
    const publications = await loadData();
    container.innerHTML = '';

    var dict = {};
    for (var i = 0; i < publications.length; i++) {
        var pub = publications[i];
        var key = pub[keyString];
        if (!dict[key]) dict[key] = [];
        dict[key].push(pub);
    }
    var allKeys = defaultKeys.slice();

    var sortedKeys = Object.keys(dict).sort();
    if (keyReverse)
        sortedKeys.reverse();

    for (var i = 0; i < sortedKeys.length; i++) {
        var key = sortedKeys[i];
        if (!allKeys.includes(key) && !lastKeys.includes(key)) {
            allKeys.push(key);
        }
    }
    allKeys = [...allKeys, ...lastKeys];

    for (var i = 0; i < allKeys.length; i++) {
        var key = allKeys[i];
        var keyPubs = dict[key];
        if (!keyPubs) continue;
        container.innerHTML += `<h2>${key} (${keyPubs.length})</h2>`;
        container.innerHTML += keyPubs.map(pub => renderItem(pub, fullNameSwitch)).join('');
    }
}

function showTab(e) {
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    e.target.classList.add('active');
    refresh();
}

function isActive(idString) {
    const element = document.getElementById(idString);
    return element.classList.contains('active');
}

function showName(e) {
    document.querySelectorAll('.name-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    e.target.classList.add('active');
    refresh();
}

async function refresh() {
    var fullNameSwitch = isActive('full-name');
    if (isActive('content-by-featured')) { return await showByFeatured(fullNameSwitch); }
    else if (isActive('content-by-year')) { return await showByYear(fullNameSwitch); }
    else if (isActive('content-by-topic')) { return await showByTopic(fullNameSwitch); }
    else if (isActive('content-by-type')) { return await showByType(fullNameSwitch); }
    else if (isActive('content-by-role')) { return await showByRole(fullNameSwitch); }
    else if (isActive('content-by-venue')) { return await showByVenue(fullNameSwitch); }
}

async function refreshSelected(keyString) {
    return refreshSelectedWithData(keyString, await loadData(), await loadResearchData());
}

function refreshSelectedWithData(keyString, publications, research) {
    var fullNameSwitch = isActive(keyString + "-full-name");

    var container = document.getElementById(keyString);
    const titles = research.find(r => r.name === keyString).titles;
    var pubs = [];
    // for (var i = 0; i < titles.length; i++) {
    //     pubs.push(publications.find(r => r.title === titles[i]));
    // }
    // 找不到标题时跳过并警告，避免 renderItem 报错导致整个页面列表消失
    // Skip and warn on unmatched titles so one bad title no longer breaks every list on the page
    for (var i = 0; i < titles.length; i++) {
        var found = publications.find(r => r.title === titles[i]);
        if (found) {
            pubs.push(found);
        } else {
            console.warn('research.json title not found in publications.json:', titles[i]);
        }
    }
    container.innerHTML = pubs.map(pub => renderItem(pub, fullNameSwitch)).join('');
}

function waitForImagesWithin(container) {
    if (!container) return Promise.resolve();
    var images = Array.from(container.querySelectorAll('img'));
    var pending = images.filter(img => !img.complete);
    if (pending.length === 0) return Promise.resolve();

    return Promise.all(
        pending.map(
            img =>
                new Promise(resolve => {
                    img.addEventListener('load', resolve, { once: true });
                    img.addEventListener('error', resolve, { once: true });
                }),
        ),
    );
}

function captureElementAnchor(el, keyString) {
    if (!el) {
        return {
            selector: null,
            offsetTop: 0,
            scrollY: window.pageYOffset,
        };
    }

    var isFull = !!el.id && el.id === keyString + '-full-name';
    var selector = isFull
        ? '#' + keyString + '-full-name'
        : '.name-tab.' + keyString + ':not([id$="-full-name"])';

    var rect = el.getBoundingClientRect();
    return {
        selector: selector,
        offsetTop: rect.top,
        scrollY: window.pageYOffset,
    };
}

function restoreElementAnchor(snapshot) {
    if (!snapshot) return;

    if (snapshot.selector) {
        var anchorNode = document.querySelector(snapshot.selector);
        if (anchorNode) {
            var rect = anchorNode.getBoundingClientRect();
            var delta = rect.top - snapshot.offsetTop;
            window.scrollTo({ top: Math.max(0, window.pageYOffset + delta), behavior: 'instant' });
            return;
        }
    }

    window.scrollTo({ top: snapshot.scrollY || 0, behavior: 'instant' });
}

function restoreElementAnchorIfNeeded(snapshot, thresholdPx) {
    if (!snapshot || !snapshot.selector) return;
    var anchorNode = document.querySelector(snapshot.selector);
    if (!anchorNode) return;

    var rect = anchorNode.getBoundingClientRect();
    var delta = rect.top - snapshot.offsetTop;
    var threshold = typeof thresholdPx === 'number' ? thresholdPx : 0.75;
    if (Math.abs(delta) <= threshold) return;

    // 'instant' bypasses the site-wide CSS scroll-behavior: smooth.
    window.scrollBy({ top: delta, left: 0, behavior: 'instant' });
}

function showResearchName(e, keyString) {
    const target = e && e.target ? e.target : null;
    const clickedAnchor = captureElementAnchor(target, keyString);
    const clickedFullName = !!(target && target.id === keyString + "-full-name");
    var root = document.documentElement;
    var prevOverflowAnchor = root.style.overflowAnchor;
    root.style.overflowAnchor = 'none';

    const keyStrings = Array.from(document.querySelectorAll('.name-tab[id$="-full-name"]'))
        .map(tab => tab.id.replace(/-full-name$/, ''));

    for (var i = 0; i < keyStrings.length; i++) {
        var key = keyStrings[i];
        var fullTab = document.getElementById(key + "-full-name");
        var shortTab = document.querySelector('.name-tab.' + key + ':not([id$="-full-name"])');

        if (fullTab) fullTab.classList.toggle('active', clickedFullName);
        if (shortTab) shortTab.classList.toggle('active', !clickedFullName);
    }

    for (var j = 0; j < keyStrings.length; j++) {
        var container = document.getElementById(keyStrings[j]);
        if (!container) continue;

        container.querySelectorAll('.authors-short').forEach(el => {
            el.style.display = clickedFullName ? 'none' : 'inline';
        });
        container.querySelectorAll('.authors-full').forEach(el => {
            el.style.display = clickedFullName ? 'inline' : 'none';
        });
    }

    restoreElementAnchorIfNeeded(clickedAnchor, 0.75);
    root.style.overflowAnchor = prevOverflowAnchor;
}