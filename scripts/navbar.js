const NAVBAR = document.getElementById("navbar")

NAVBAR.innerHTML = `
            <a href="/"><span>home</span></a>
            <a href="/games/"><span>games</span></a>
            <a href="/about/"><span>about</span></a>
            <a href="/user/"><span>user</span></a>
            <a class="xmas" href="/event/christmas/"><span><div class="icon" style="background-image:url('/assets/site/seasonal/xmas/christmas_tree.png');"></div>event</span></a>
`