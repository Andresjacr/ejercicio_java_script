import { postContacts, patchContacts, deleteContacts } from "../../../Apis/contact/contactApi.js"
import ContactModel from "../../../Models/contactModel.js"

export class RegContacto extends HTMLElement {
  constructor() {
    super()
    this.render()
    this.saveData()
    this.enabledBtns()
    this.eventoEditar()
    this.eventoEliminar()
    this.disableFrm(true)
    this.listenForContactSelection()
  }

  render() {
    this.innerHTML = /* html */ `
      <style rel="stylesheet">
        @import "./App/Components/contacto/contactoStyle.css">
      </style>
        <div class="card mt-3">
            <div class="card-header">
                Registro de Contactos <span class="badge rounded-pill text-bg-primary" id="idView"></span>
            </div>
            <div class="card-body">
                <form id="frmDataContacto">
                    <div class="row">
                        <div class="col">
                            <label for="nombreContacto" class="form-label">Nombre Contacto</label>
                            <input type="text" class="form-control" id="nombreContacto" name ="nombreContacto">
                        </div>
                        <div class="col">
                            <label for="apellidoContacto" class="form-label">Apellidos Contacto</label>
                            <input type="text" class="form-control" id="apellidoContacto" name="apellidoContacto">
                        </div>
                    </div>
                    <div class="row">
                        <div class="col">
                            <label for="nroCelular" class="form-label">Nro Celular</label>
                            <input type="text" class="form-control" id="nroCelular" name ="nroCelular">
                        </div>
                        <div class="col">
                            <label for="emailContacto" class="form-label">Email</label>
                            <input type="text" class="form-control" id="emailContacto" name="emailContacto">
                        </div>
                        <div class="col">
                            <label for="nroResidencia" class="form-label">Nro Residencia</label>
                            <input type="text" class="form-control" id="nroResidencia" name="nroResidencia">
                        </div>
                    </div>
                    <div class="row mt-3">
                        <div class="col">
                            <div class="container mt-4 text-center">
                                <a href="#" class="btn btn-primary"  id="btnNuevo" data-ed='[["#btnGuardar","#btnCancelar"],["#btnNuevo","#btnEditar","#btnEliminar"]]'>Nuevo</a>
                                <a href="#" class="btn btn-dark " id="btnCancelar" data-ed='[["#btnNuevo"],["#btnGuardar","#btnEditar","#btnEliminar","#btnCancelar"]]'>Cancelar</a>
                                <a href="#" class="btn btn-success" id="btnGuardar" data-ed='[["#btnEditar","#btnCancelar","#btnNuevo","#btnEliminar"],["#btnGuardar"]]'>Guardar</a>
                                <a href="#" class="btn btn-warning" id="btnEditar" data-ed='[[],[]]'>Editar</a>
                                <a href="#" class="btn btn-danger" id="btnEliminar" data-ed='[["#btnNuevo"],["#btnGuardar","#btnEditar","#btnEliminar","#btnCancelar"]]'>Eliminar</a>
                            </div>
                        </div>
                    </div> 
                </form>
            </div>
        </div>
      `
    this.querySelector("#btnNuevo").addEventListener("click", (e) => {
      this.ctrlBtn(e.target.dataset.ed)
      this.resetIdView()
      this.disableFrm(false)
    })
    this.querySelector("#btnCancelar").addEventListener("click", (e) => {
      this.ctrlBtn(e.target.dataset.ed)
      this.resetIdView()
      this.disableFrm(true)
    })
  }

  listenForContactSelection() {
    document.addEventListener("contactSelected", (e) => {
      const contact = e.detail
      this.loadContactToForm(contact)
    })
  }

  loadContactToForm(contact) {
    const frmRegistro = document.querySelector("#frmDataContacto")

    // Enable form and buttons for editing
    this.disableFrm(false)
    this.viewData(contact.id)

    // Populate form fields
    frmRegistro.elements["nombreContacto"].value = contact.nombreContacto || ""
    frmRegistro.elements["apellidoContacto"].value = contact.apellidoContacto || ""
    frmRegistro.elements["nroCelular"].value = contact.nroCelular || ""
    frmRegistro.elements["emailContacto"].value = contact.emailContacto || ""
    frmRegistro.elements["nroResidencia"].value = contact.nroResidencia || ""

    // Enable edit and delete buttons
    document.querySelector("#btnNuevo").classList.add("disabled")
    document.querySelector("#btnGuardar").classList.add("disabled")
    document.querySelector("#btnEditar").classList.remove("disabled")
    document.querySelector("#btnEliminar").classList.remove("disabled")
    document.querySelector("#btnCancelar").classList.remove("disabled")
  }

  resetIdView = () => {
    const idView = document.querySelector("#idView")
    idView.innerHTML = ""
  }

  eventoEditar = () => {
    document.querySelector("#btnEditar").addEventListener("click", (e) => {
      this.editData()
      e.stopImmediatePropagation()
      e.preventDefault()
    })
  }

  eventoEliminar = () => {
    document.querySelector("#btnEliminar").addEventListener("click", (e) => {
      this.delData(e)
      e.stopImmediatePropagation()
      e.preventDefault()
    })
  }

  ctrlBtn = (e) => {
    const data = JSON.parse(e)
    data[0].forEach((boton) => {
      const btnActual = document.querySelector(boton)
      btnActual.classList.remove("disabled")
    })
    data[1].forEach((boton) => {
      const btnActual = document.querySelector(boton)
      btnActual.classList.add("disabled")
    })
  }

  enabledBtns = () => {
    document.querySelectorAll(".btn").forEach((val, id) => {
      this.ctrlBtn(val.dataset.ed)
    })
  }

  editData = () => {
    const frmRegistro = document.querySelector("#frmDataContacto")
    const datos = Object.fromEntries(new FormData(frmRegistro).entries())
    const idView = document.querySelector("#idView")
    const id = idView.textContent

    patchContacts(datos, id)
      .then((response) => {
        if (response.ok) {
          return response.json()
        } else {
          throw new Error(`Error en la solicitud PUT: ${response.status} - ${response.statusText}`)
        }
      })
      .then((responseData) => {
        this.refreshContactList()
        this.resetIdView()
        this.disableFrm(true)
        document.querySelector("#btnNuevo").classList.remove("disabled")
        alert("Contacto actualizado exitosamente")
      })
      .catch((error) => {
        console.error("Error en la solicitud PUT:", error.message)
        alert("Error al actualizar el contacto")
      })
  }

  delData = (e) => {
    const idView = document.querySelector("#idView")
    const id = idView.textContent

    if (!id) {
      alert("No hay contacto seleccionado para eliminar")
      return
    }

    if (!confirm("¿Está seguro de eliminar este contacto?")) {
      return
    }

    deleteContacts(id)
      .then((response) => {
        if (response.ok) {
          return response.json()
        } else {
          throw new Error(`Error en la solicitud DELETE: ${response.status} - ${response.statusText}`)
        }
      })
      .then((responseData) => {
        this.resetIdView()
        this.disableFrm(true)
        this.ctrlBtn(e.target.dataset.ed)
        this.refreshContactList()
        alert("Contacto eliminado exitosamente")
      })
      .catch((error) => {
        console.error("Error en la solicitud DELETE:", error.message)
        alert("Error al eliminar el contacto")
      })
  }

  saveData = () => {
    const frmRegistro = document.querySelector("#frmDataContacto")
    document.querySelector("#btnGuardar").addEventListener("click", (e) => {
      const datos = Object.fromEntries(new FormData(frmRegistro).entries())

      postContacts(datos)
        .then((response) => {
          if (response.ok) {
            return response.json()
          } else {
            throw new Error(`Error en la solicitud POST: ${response.status} - ${response.statusText}`)
          }
        })
        .then((responseData) => {
          this.viewData(responseData.id)
          this.refreshContactList()
          alert("Contacto guardado exitosamente")
        })
        .catch((error) => {
          console.error("Error en la solicitud POST:", error.message)
          alert("Error al guardar el contacto")
        })

      this.ctrlBtn(e.target.dataset.ed)
      e.stopImmediatePropagation()
      e.preventDefault()
    })
  }

  refreshContactList() {
    const lstContacto = document.querySelector("lst-contacto")
    if (lstContacto) {
      lstContacto.loadContacts()
    }
  }

  viewData = (id) => {
    const idView = document.querySelector("#idView")
    idView.innerHTML = id
  }

  disableFrm = (estado) => {
    const frm = {
      nombreContacto: "",
      apellidoContacto: "",
      nroCelular: "",
      emailContacto: "",
      nroResidencia: "",
    }
    const frmRegistro = document.querySelector("#frmDataContacto")
    const myFrm = new FormData()
    Object.entries(ContactModel).forEach(([key, value]) => myFrm.append(key, value))
    myFrm.forEach((value, key) => {
      frmRegistro.elements[key].value = value
      frmRegistro.elements[key].disabled = estado
    })
  }
}

customElements.define("reg-contacto", RegContacto)