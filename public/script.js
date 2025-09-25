const form = document.getElementById("openForm");
const status = document.getElementById("status");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  status.textContent = "Opening browser...";

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const domain = document.getElementById("domain").value;
  const workType = document.getElementById("workType").value;
  const location = document.getElementById("location").value;

  try {
    const res = await fetch("/open", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({ email, password, domain, workType, location })
    });
    const data = await res.json();
    status.textContent = data.message;
  } catch(err) {
    status.textContent = "Error opening Unstop: " + err.message;
  }
});
