import Contact from "../db/models/contact.js";

const listContacts = async (ownerId) => {
  return Contact.findAll({
    where: { owner: ownerId },
  });
};

const getContactById = async (id, ownerId) => {
  return Contact.findOne({
    where: { id, owner: ownerId },
  });
};

const addContact = async (body) => {
  return Contact.create(body);
};

const removeContact = async (id, ownerId) => {
  const contact = await Contact.findOne({
    where: { id, owner: ownerId },
  });

  if (!contact) return null;

  await contact.destroy();
  return contact;
};

const updateContact = async (id, ownerId, body) => {
  const contact = await Contact.findOne({
    where: { id, owner: ownerId },
  });

  if (!contact) return null;

  return contact.update(body);
};

const updateStatusContact = async (id, ownerId, body) => {
  const contact = await Contact.findOne({
    where: { id, owner: ownerId },
  });

  if (!contact) return null;

  return contact.update(body);
};

export default {
  listContacts,
  getContactById,
  addContact,
  removeContact,
  updateContact,
  updateStatusContact,
};