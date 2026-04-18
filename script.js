const RSS_SOURCES = [
    { name: "BBC News", url: "https://feeds.bbci.co.uk/news/rss.xml" },
    { name: "Channels TV", url: "https://www.channelstv.com/feed/" },
    { name: "Vanguard", url: "https://www.vanguardngr.com/feed/" }
];

const API_BASE = "https://api.rss2json.com/v1/api.json?rss_url=";

const newsContainer = document.getElementById("newsContainer");
const searchInput = document.getElementById("searchinput");

let allItems = []

function loadNews() {
    newsContainer.innerHTML = "<p id='loadingText'>Loading headlines...</p>";

    const promises = RSS_SOURCES.map(source => {
        const API_URL = `${API_BASE}${encodeURIComponent(source.url)}`;
        return fetch(API_URL)
            .then(response => response.json())
            .then(data => {
                // Add source info to each item
                if (data.items) {
                    data.items.forEach(item => {
                        item.source = source.name;
                    });
                }
                return data.items || [];
            })
            .catch(error => {
                console.log(`Error loading ${source.name}:`, error);
                return [];
            });
    });

    Promise.all(promises)
        .then(results => {
            allItems = results.flat();
            // Sort by date, newest first
            allItems.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
            renderCards(allItems);
        })
        .catch(error => {
            newsContainer.innerHTML = "<p>Failed to load news. Try again later.</p>";
            console.log("Error: ", error);
        });
}

loadNews();

function renderCards(items) {
  newsContainer.innerHTML = "";

  if (items.length === 0) {
    newsContainer.innerHTML = "<p id='loadingText'>No headlines match your search.</p>";
    return;
  }

  items.forEach(function(item) {
    const card = document.createElement("div");
    card.classList.add("news-card");

    // Try multiple image sources
    let imageUrl = null;
    if (item.thumbnail) {
      imageUrl = item.thumbnail;
    } else if (item.enclosure && item.enclosure.url) {
      imageUrl = item.enclosure.url;
    } else if (item.media && item.media.content && item.media.content[0] && item.media.content[0].url) {
      imageUrl = item.media.content[0].url;
    }

    const imageHtml = imageUrl ? `<img src="${imageUrl}" alt="News image">` : '';

    const plainDescription = item.description ? item.description.replace(/<[^>]*>/g, '').trim() : '';
    const previewText = plainDescription.length > 280 ? `${plainDescription.substring(0, 280).trim()}...` : plainDescription;
    const descriptionHtml = previewText ? `<p class="description">${previewText}</p>` : '';

    card.innerHTML = `
      ${imageHtml}
      <div class="content">
        <a href="${item.link}" target="_blank">${item.title}</a>
        <p class="meta">${new Date(item.pubDate).toDateString()} • ${item.source}</p>
        ${descriptionHtml}
        <div class="actions">
          <a class="read-more" href="${item.link}" target="_blank" rel="noopener">Read more</a>
        </div>
      </div>
    `;

    newsContainer.appendChild(card);
  });
}

searchInput.addEventListener("input", function() {
  const keyword = searchInput.value.toLowerCase();

  const filtered = allItems.filter(function(item) {
    return item.title.toLowerCase().includes(keyword)
  });

  renderCards(filtered);
});