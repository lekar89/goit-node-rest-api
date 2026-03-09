import Contact from "../db/models/contact.js";

const listContacts = async () => {
  return await Contact.findAll();
};

const getContactById = async (id) => {
  return await Contact.findByPk(id);
};

const addContact = async (body) => {
  return await Contact.create(body);
};

const removeContact = async (id) => {
  const contact = await Contact.findByPk(id);

  if (!contact) {
    return null;
  }

  await contact.destroy();
  return contact;
};

const updateContact = async (id, body) => {
  const contact = await Contact.findByPk(id);

  if (!contact) {
    return null;
  }

  return await contact.update(body);
};

const updateStatusContact = async (id, body) => {
  const contact = await Contact.findByPk(id);

  if (!contact) {
    return null;
  }

  return await contact.update({ favorite: body.favorite });
};

export default {
  listContacts,
  getContactById,
  addContact,
  removeContact,
  updateContact,
  updateStatusContact,
};
