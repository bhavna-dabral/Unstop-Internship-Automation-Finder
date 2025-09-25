document.getElementById("searchForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const domain = document.getElementById("domain").value;
  const workType = document.getElementById("workType").value;

  const res = await fetch("/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ domain, workType }),
  });

  const data = await res.json();
  const resultsEl = document.getElementById("results");
  resultsEl.innerHTML = "";

  if (!data.length) {
    resultsEl.innerHTML = "<li>No internships found.</li>";
    return;
  }

  data.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `<a href="${item.link}" target="_blank">${item.title}</a> - ${item.company}`;
    resultsEl.appendChild(li);
  });
});
