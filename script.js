document.addEventListener('DOMContentLoaded', () => {
    const contactList = document.getElementById('contact-list');
    const contactDetails = document.getElementById('contact-details');
    const addModal = document.getElementById('add-modal');
    const addForm = document.getElementById('add-form');

    let contacts = JSON.parse(localStorage.getItem('contacts')) || [];
    let selectedIndex = null;
    let isEditing = false;

    function toBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = err => reject(err);
        });
    }

    function renderContacts() {
        contacts.sort((a, b) => a.name.localeCompare(b.name)); 
        contactList.innerHTML = '';

        let currentLetter = '';

        contacts.forEach((contact, index) => {
            const firstLetter = contact.name.charAt(0).toUpperCase();

            if (firstLetter !== currentLetter) {
                currentLetter = firstLetter;
                const letterHeader = document.createElement('li');
                letterHeader.textContent = currentLetter;
                letterHeader.style.fontWeight = 'bold';
                letterHeader.style.marginTop = '10px';
                letterHeader.style.fontSize = '1.2em';
                letterHeader.style.color = '#000000ff';
                contactList.appendChild(letterHeader);
            }

            const li = document.createElement('li');
            li.className = 'contact-item';

            if (index === selectedIndex) li.classList.add('selected');

            li.innerHTML = `<div class="contact-name">${contact.name}</div>`;
            li.onclick = () => selectContact(index);

            contactList.appendChild(li);
        });
    }

    function selectContact(index) {
        if (isEditing) return;

        selectedIndex = index;
        const contact = contacts[index];

        const avatarSrc = contact.image || 'https://via.placeholder.com/80?text=👤';

        contactDetails.innerHTML = `
            <img src="${avatarSrc}" class="avatar">
            <h2>${contact.name}</h2>
            <div class="contact-details">
                <p><strong>📧 E-mail:</strong> ${contact.email}</p>
                <p><strong>📞 Telefone:</strong> ${contact.phone}</p>
                <div class="buttons">
                    <button class="edit-btn" onclick="startEdit(${index})">✏️ Editar</button>
                    <button class="delete-btn" onclick="deleteContact(${index})">🗑️ Excluir</button>
                </div>
            </div>
        `;

        renderContacts();
    }

    window.openModal = () => {
        addModal.style.display = 'flex';
    };

    window.closeModal = () => {
        addModal.style.display = 'none';
        addForm.reset();
    };

    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('modal-name').value.trim();
        const email = document.getElementById('modal-email').value.trim();
        const phone = document.getElementById('modal-phone').value.trim();
        const imageFile = document.getElementById('modal-image').files[0];

        let image = null;
        if (imageFile) image = await toBase64(imageFile);

        if (name && email && phone) {
            contacts.push({ name, email, phone, image });
            localStorage.setItem('contacts', JSON.stringify(contacts));

            closeModal();
            renderContacts();

            const newIndex = contacts.findIndex(c => c.name === name && c.email === email);
            selectContact(newIndex);
        } else {
            alert("Preencha nome, e-mail e telefone!");
        }
    });

    
    window.startEdit = (index) => {
        isEditing = true;
        const contact = contacts[index];

        contactDetails.innerHTML = `
            <h2>Editando: ${contact.name}</h2>
            <div class="edit-form">
                <input type="email" id="edit-email" value="${contact.email}" placeholder="E-mail">
                <input type="tel" id="edit-phone" value="${contact.phone}" placeholder="Telefone">
                <label for="edit-image">Alterar imagem:</label>
                <input type="file" id="edit-image" accept="image/*">
                <div class="buttons">
                    <button class="save-btn" onclick="saveEdit(${index})">💾 Salvar</button>
                    <button class="cancel-btn" onclick="cancelEdit(${index})">❌ Cancelar</button>
                </div>
            </div>
        `;
    };

    window.saveEdit = async (index) => {
        const newEmail = document.getElementById('edit-email').value;
        const newPhone = document.getElementById('edit-phone').value;
        const file = document.getElementById('edit-image').files[0];

        let newImage = contacts[index].image;
        if (file) newImage = await toBase64(file);

        if (newEmail && newPhone) {
            contacts[index].email = newEmail;
            contacts[index].phone = newPhone;
            contacts[index].image = newImage;

            localStorage.setItem('contacts', JSON.stringify(contacts));
            isEditing = false;

            renderContacts();
            selectContact(index);
        } else {
            alert("Preencha todos os campos!");
        }
    };

    window.cancelEdit = (index) => {
        isEditing = false;
        selectContact(index);
    };

    window.deleteContact = (index) => {
        contacts.splice(index, 1);
        localStorage.setItem('contacts', JSON.stringify(contacts));
        selectedIndex = null;
        contactDetails.innerHTML = `<div class="no-selection"><p>👤 Selecione um contato à esquerda para ver os detalhes.</p></div>`;
        renderContacts();
    };

    renderContacts();
});
