document.addEventListener("DOMContentLoaded", function () {
  const buyBtn = document.getElementById("custom-buy-now");
  if (!buyBtn) return;

  buyBtn.addEventListener("click", () => {
    window.open("/popup", "popup", "width=500,height=600");
  });
});
