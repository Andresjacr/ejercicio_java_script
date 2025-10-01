const ContactModel = {
    nombreContacto: '',
    apellidoContacto: '',
    nroCelular: '',
    emailContacto: '',
    nroResidencia: '',
}
export default ContactModel;

fetch ("https://68dc77327cd1948060aa6032.mockapi.io/:endpoint",{
    method:"POST",
    headers:{
        "Content-Type": "application/json"
    },
    body:JSON.stringify(ContactModel)
})
.then(res=>res.json())
.then(data=>console.log("guardado",data))
.catch(err=>console.error("error:",err));