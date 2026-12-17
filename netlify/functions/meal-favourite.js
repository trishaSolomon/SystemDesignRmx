import { connectDatabase } from '../../server/database.js'
import { MealFavourite } from '../../server/models.js'

export const config = { path: '/api/meal-favourite' }

export default async (request) => {
    const mealId = new URL(request.url).searchParams.get('mealId')
    if (!mealId) {
        return Response.json({ error: 'A meal ID is required.' }, { status: 400 })
    }

    if (request.method === 'PUT') {
        try {
            const { name } = (await request.json()) ?? {}
            const item = await MealFavourite.validate({ mealId, name })
            await connectDatabase()
            await MealFavourite.init()
            await MealFavourite.updateOne(
                { mealId: item.mealId },
                { $set: { name: item.name } },
                { upsert: true }
            )
            return Response.json(item, { status: 200 })
        } catch (error) {
            if (error instanceof SyntaxError) {
                return Response.json({ error: 'Invalid JSON body.' }, { status: 400 })
            }
            if (error.name === 'ValidationError') {
                return Response.json({ error: 'A valid meal ID and name are required.' }, { status: 400 })
            }
            console.error('PUT /api/meal-favourite failed:', error.name)
            return Response.json({ error: 'Failed to save meal favourite.' }, { status: 500 })
        }
    }

    if (request.method === 'DELETE') {
        try {
            await connectDatabase()
            await MealFavourite.deleteOne({ mealId })
            return new Response(null, { status: 204 })
        } catch (error) {
            console.error('DELETE /api/meal-favourite failed:', error.name)
            return Response.json({ error: 'Failed to remove meal favourite.' }, { status: 500 })
        }
    }

    return Response.json({ error: 'Method not allowed.' }, {
        status: 405,
        headers: { Allow: 'PUT, DELETE' }
    })
}
