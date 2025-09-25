const steps = document.querySelectorAll(".step");
let currentStep = 0;

function showStep(index) {
  steps.forEach((s,i)=>s.classList.toggle("hidden", i!==index));
}

document.querySelectorAll(".next-btn").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    if(currentStep < steps.length-1){ currentStep++; showStep(currentStep); }
  });
});

document.querySelectorAll(".prev-btn").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    if(currentStep>0){ currentStep--; showStep(currentStep); }
  });
});

document.getElementById("openBtn").addEventListener("click", async ()=>{
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const domain = document.getElementById("domain").value;
  const workType = document.getElementById("workType").value;
  const location = document.getElementById("location").value;
  const type = document.getElementById("type").value;

  const status = document.getElementById("status");
  status.textContent = "Opening Unstop browser...";

  try {
    const res = await fetch("/open", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body: JSON.stringify({ email, password, domain, workType, location, type })
    });
    const data = await res.json();
    status.textContent = data.message;
  } catch(err){
    status.textContent = "Error: " + err.message;
  }
});
