const fs = require('fs');



module.exports = {
    getDailyReports: getDailyReports
}


function getDailyPathsFiles ( number ) {
    return getLastDays(number).map( date =>{
        return `./metrics/${date[2]}/${date[1]}/${date[0]}/${date[2]}${date[1]}${date[0]}-daylySummarized.json`
    }).reverse()
}

function getLastDays ( number ) {
    return [...Array(parseInt(number))].map((_, i) => {
        return i+1;
    }).map(function (n) {
        var d = new Date();
        d.setDate(d.getDate() - n);
        return (function (day, month, year, date) {
            return [day < 10 ? '0' + day : day, month + 1 < 10 ? '0' + month + 1 : month + 1, year, date];
        })(d.getDate(), d.getMonth(), d.getFullYear(), d);
    });
}

async function getDailyReports(countDays) {
    let datos = [];
    try{
            getDailyPathsFiles(countDays).forEach(curretnPath => {
            const data = fs.readFileSync(`${curretnPath}`)
            datos.push(JSON.parse(data))
        });
        
    }catch(err){
        console.log(err);
    }finally{
       return datos;
    }
}