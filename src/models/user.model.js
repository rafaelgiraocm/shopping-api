class UserModel {
  constructor({ id, name, email, password, role = 'user', createdAt }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.password = password;
    this.role = role;
    this.createdAt = createdAt || new Date().toISOString();
  }

  toPublic() {
    const { password, ...pub } = this;
    return pub;
  }
}

module.exports = UserModel;
