import { getContacts } from "../../../Apis/contact/contactApi.js"

export class LstContacto extends HTMLElement {
  constructor() {
    super()
    this.render()
    this.loadContacts() // Load contacts when component initializes
  }

  render() {
    this.innerHTML = /* html */ `
      <style rel="stylesheet">
        @import "./App/Components/contacto/contactoStyle.css";
      </style>
        <div class="card mt-3">
            <div class="card-header">
                Listado de Contactos
            </div>
            <div class="card-body">
                <div id="contactList">
                    <p class="text-center">Cargando contactos...</p>
                </div>
            </div>
        </div>     
      `
  }

  async loadContacts() {
    const contactList = this.querySelector("#contactList")

    try {
      const contacts = await getContacts()

      if (contacts.length === 0) {
        contactList.innerHTML = '<p class="text-center text-muted">No hay contactos registrados</p>'
        return
      }

      // Create table to display contacts
      contactList.innerHTML = `
        <table class="table table-striped table-hover">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Apellido</th>
              <th>Celular</th>
              <th>Email</th>
              <th>Residencia</th>
            </tr>
          </thead>
          <tbody>
            ${contacts
              .map(
                (contact) => `
              <tr class="contact-row" data-id="${contact.id}" style="cursor: pointer;">
                <td>${contact.id}</td>
                <td>${contact.nombreContacto || ""}</td>
                <td>${contact.apellidoContacto || ""}</td>
                <td>${contact.nroCelular || ""}</td>
                <td>${contact.emailContacto || ""}</td>
                <td>${contact.nroResidencia || ""}</td>
              </tr>
            `,
              )
              .join("")}
          </tbody>
        </table>
      `

      // Add click event to rows to select contact
      this.querySelectorAll(".contact-row").forEach((row) => {
        row.addEventListener("click", () => {
          const contactId = row.dataset.id
          const contact = contacts.find((c) => c.id === contactId)
          this.selectContact(contact)
        })
      })
    } catch (error) {
      contactList.innerHTML = '<p class="text-center text-danger">Error al cargar los contactos</p>'
      console.error("Error loading contacts:", error)
    }
  }

  selectContact(contact) {
    const event = new CustomEvent("contactSelected", {
      detail: contact,
      bubbles: true,
    })
    this.dispatchEvent(event)
  }
}

customElements.define("lst-contacto", LstContacto)
