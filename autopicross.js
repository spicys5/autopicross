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
    const tableHolder = document.getElementsByClassName("flex flex-col items-center gap-4")  
    const table = tableHolder[0].querySelector("table")
    
    console.log(readTableTop(table))

}

function readTableTop(table) {
    clues = Array.from(table.tHead.rows)[0].getElementsByClassName("flex flex-col justify-end items-center h-full gap-1")
    
    vertClues = []
    Array.from(clues).forEach(element => {
        numberBlocks = element.getElementsByClassName("text-sm block ")
        columnClues = []
        Array.from(numberBlocks).forEach(block => {
            columnClues.push(parseInt(block.textContent))
        })
        vertClues.push(columnClues)
    });
    return vertClues
}

function readTableBody() {

}

function findSolution() {

}