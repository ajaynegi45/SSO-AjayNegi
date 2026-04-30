import User from "../models/User.js";

class UserService {
    async findByEmail(email) {
        return await User.findOne({email});
    }

    async findById(id) {
        return await User.findById(id);
    }

    async createUser(userData) {
        return await User.create(userData);
    }

    async updateProfile(userId, updates) {
        const user = await User.findById(userId);
        if (!user) throw new Error("User not found");

        if (updates.name) user.name = updates.name;
        // Add other fields as needed

        await user.save();
        return user;
    }
}

export default new UserService();
