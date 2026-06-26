if (location.hostname === "picrossmultiplayer.de" && location.pathname.startsWith("/game/")) {
    solvePicross()
}


function solvePicross() {
    console.log("Game has loaded in. Reading the picross...")
    readPicross()
    findSolution()
}

function readPicross() {
    // this is the div that holds the table of the main board
    tableHolder = document.getElementsByClassName("flex flex-col items-center gap-4")  
    holderHtml = tableHolder[0].innerHTML

    console.log(holderHtml)
}

function findSolution() {

}