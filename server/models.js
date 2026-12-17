import mongoose from 'mongoose'

// Use the canonical PokeAPI name to keep one favourite per Pokémon.
const favouriteSchema = new mongoose.Schema({
    mealId: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    }
}, { collection: 'favourite_Meals', versionKey: false })

export const Favourite = mongoose.models.Favourite || mongoose.model('Favourite', favouriteSchema)
export const MealFavourite = Favourite
