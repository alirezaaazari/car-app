const hambergurMenu = document.querySelector(".hambergur-menu");
hambergurMenu.addEventListener("click",function () {
    document.body.classList.toggle("active")
});



const panelLinks = document.querySelectorAll(".mobile-menu-panel nav a")

panelLinks.forEach(function(link){
    link.addEventListener("click" , function(){
        document.body.classList.remove("active")
    });
});