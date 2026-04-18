const RSS_URL = "https://feeds.bbci.co.uk/news/rss.xml";
const API_URL = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(RSS_URL)}`;

const newsContainer = document.getElementById("newsContainer");
const searchInput = document.getElementById("searchinput");

let allItems = []

fetch(API_URL)
  .then(function(response) {
    return response.json();
  })
  .then(function(data) {
    allItems = data.items;
    renderCards(allItems);
  })
  .catch(function(error) {
    newsContainer.innerHTML = "<p>Failed to load news. Try again later.</p>";
    console.log("Error: ", error);
  });

function renderCards(items) {
  newsContainer.innerHTML = "";

  if (items.length === 0) {
    newsContainer.innerHTML = "<p id='loadingText'>No headlines match your search.</p>";
    return;
  }

  items.forEach(function(item) {
    const card = document.createElement("div");
    card.classList.add("news-card");

    const imageHtml = item.thumbnail ? `<img src="${item.thumbnail}" alt="News image">` : '';
    const descriptionHtml = item.description ? `<p class="description">${item.description.replace(/<[^>]*>/g, '').substring(0, 150)}...</p>` : '';

    card.innerHTML = `
      ${imageHtml}
      <div class="content">
        <a href="${item.link}" target="_blank">${item.title}</a>
        <p class="meta">${new Date(item.pubDate).toDateString()}</p>
        ${descriptionHtml}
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