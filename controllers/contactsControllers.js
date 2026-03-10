import contactsService from "../services/contactsServices.js";
import { createContactSchema, updateContactSchema } from "../schemas/contactsSchemas.js";

export async function getAllContacts(req, res, next) {
  try {
    const contacts = await contactsService.listContacts(req.user.id);
    res.status(200).json(contacts);
  } catch (err) {
    next(err);
  }
}

export const getOneContact = async (req, res) => {
  try {
    const { id } = req.params;
    const contact = await contactsService.getContactById(id, req.user.id);

    if (!contact) {
      return res.status(404).json({ message: "Not found" });
    }

    res.status(200).json(contact);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    const removed = await contactsService.removeContact(id,req.user.id);

    if (!removed) {
      return res.status(404).json({ message: "Not found" });
    }

    res.status(200).json(removed);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



export const createContact = async (req, res) => {
  try {
    const { error } = createContactSchema.validate(req.body);

    if (error) {
      return res.status(400).json({ message: error.message });
    }

    const { name, email, phone } = req.body;

    const newContact = await contactsService.addContact({
      name,
      email,
      phone,
      owner: req.user.id,
    });

    res.status(201).json(newContact);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const updateContact = async (req, res) => {
  try {
    const { error } = updateContactSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.message });
    }

    const { id } = req.params;
    const updated = await contactsService.updateContact(id, req.user.id,
  req.body);

    if (!updated) {
      return res.status(404).json({ message: "Not found" });
    }

    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateFavorite = async (req, res) => {
  try {
    const { contactId } = req.params;

    if (req.body.favorite === undefined) {
      return res.status(400).json({ message: "missing field favorite" });
    }

    const updated = await contactsService.updateStatusContact(contactId, req.user.id, req.body);

    if (!updated) {
      return res.status(404).json({ message: "Not found" });
    }

    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};