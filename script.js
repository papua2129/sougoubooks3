const revealItems = document.querySelectorAll(".reveal");
const light = document.querySelector(".cursor-light");
const diagnosisResult = document.querySelector("#diagnosis-result");
const diagnosisButtons = document.querySelectorAll(".option-row button");

const questionPrompts = {
  q1: "最初の問いは、今日の学習でどう変わりましたか。",
  q2: "今の調べ方で、問いに近づけていると言えますか。",
  q3: "次に誰に聞くと、見方が広がりそうですか。",
  q4: "まだ残っている違和感は、次の問いになりませんか。"
};

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  { threshold: 0.14 }
);

revealItems.forEach((item) => observer.observe(item));

diagnosisButtons.forEach((button, index) => {
  if (index === 0) {
    button.classList.add("active");
  }

  button.addEventListener("click", () => {
    diagnosisButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    diagnosisResult.textContent = questionPrompts[button.dataset.target];
  });
});

window.addEventListener("pointermove", (event) => {
  if (!light) return;
  light.style.left = `${event.clientX}px`;
  light.style.top = `${event.clientY}px`;
});

const canvas = document.querySelector("#question-canvas");
const ctx = canvas?.getContext("2d");
let width = 0;
let height = 0;
let nodes = [];
let animationFrame = 0;

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const ratio = window.devicePixelRatio || 1;
  width = canvas.offsetWidth;
  height = canvas.offsetHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  nodes = Array.from({ length: Math.max(18, Math.round(width / 58)) }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: index % 5 === 0 ? 5 : 2.5,
    vx: (Math.random() - 0.5) * 0.36,
    vy: (Math.random() - 0.5) * 0.36
  }));
}

function drawCanvas() {
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, width, height);

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "rgba(78, 124, 255, 0.25)");
  gradient.addColorStop(1, "rgba(223, 255, 47, 0.12)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  nodes.forEach((node, index) => {
    node.x += node.vx;
    node.y += node.vy;

    if (node.x < 0 || node.x > width) node.vx *= -1;
    if (node.y < 0 || node.y > height) node.vy *= -1;

    for (let next = index + 1; next < nodes.length; next += 1) {
      const other = nodes[next];
      const distance = Math.hypot(node.x - other.x, node.y - other.y);

      if (distance < 150) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.18 - distance / 900})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(other.x, other.y);
        ctx.stroke();
      }
    }

    ctx.fillStyle = index % 5 === 0 ? "#dfff2f" : "rgba(255,255,255,0.72)";
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.font = "900 120px Inter, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  ctx.fillText("?", width * 0.72, height * 0.3);
  ctx.fillText("?", width * 0.1, height * 0.72);

  animationFrame = requestAnimationFrame(drawCanvas);
}

if (canvas && ctx) {
  resizeCanvas();
  drawCanvas();
  window.addEventListener("resize", resizeCanvas);
}

window.addEventListener("beforeunload", () => {
  cancelAnimationFrame(animationFrame);
});
