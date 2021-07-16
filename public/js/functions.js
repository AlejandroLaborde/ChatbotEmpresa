
function actualizaEstado(){
    fetch("/codigo").then(resp=>{
        resp.json().then(codigo=>{
            if(codigo.otraSession ){
                if(!window.location.href.includes('inicio')){
                    window.location.href = "/session"
                }
            }else{
                if(codigo.clientReady && !window.location.href.includes('running')){
                    window.location.href = "/running";
                }
                if(!codigo.clientReady && !window.location.href.includes('inicio')){
                    window.location.href = "/inicio";
                }
            }
            if(codigo !=null && codigo.src !=null){
                document.getElementById("waqrcode").src = codigo.src
            }
            
        }).catch(err=>{
            console.log(err)
        })
    }).catch(err=>{
        console.log(err)
    })
}



function thisSession(){
    window.location.href = "/inicio";

}


