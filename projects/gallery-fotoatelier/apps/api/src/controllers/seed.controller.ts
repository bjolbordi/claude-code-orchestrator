import { Request, Response } from 'express';
import {
  ArtistModel, ArtworkModel, ExhibitionModel, ArtFairModel,
  TeamMemberModel, CategoryModel, DropshopCollectionModel,
  NewsArticleModel, SettingsModel,
} from '@gallery-fotoatelier/database';
import { sendSuccess } from '@gallery-fotoatelier/shared';

/** Seed database with initial mock data. Only works if DB is empty. */
export async function seedDatabase(_req: Request, res: Response): Promise<void> {
  const artworkCount = await ArtworkModel.countDocuments();
  if (artworkCount > 0) {
    sendSuccess(res, { message: 'Database already has data, skipping seed.' });
    return;
  }

  // Import mock data from the body (frontend sends it)
  const { artists, artworks, exhibitions, artFairs, teamMembers, categories, dropshopCollections, newsArticles, settings } = _req.body;

  if (artists?.length) await ArtistModel.insertMany(artists);
  if (artworks?.length) await ArtworkModel.insertMany(artworks);
  if (exhibitions?.length) await ExhibitionModel.insertMany(exhibitions);
  if (artFairs?.length) await ArtFairModel.insertMany(artFairs);
  if (teamMembers?.length) await TeamMemberModel.insertMany(teamMembers);
  if (categories?.length) await CategoryModel.insertMany(categories);
  if (dropshopCollections?.length) await DropshopCollectionModel.insertMany(dropshopCollections);
  if (newsArticles?.length) await NewsArticleModel.insertMany(newsArticles);
  if (settings) await SettingsModel.findByIdAndUpdate('site-settings', settings, { upsert: true });

  sendSuccess(res, {
    message: 'Database seeded successfully',
    counts: {
      artists: artists?.length || 0,
      artworks: artworks?.length || 0,
      exhibitions: exhibitions?.length || 0,
      artFairs: artFairs?.length || 0,
      teamMembers: teamMembers?.length || 0,
      categories: categories?.length || 0,
      dropshopCollections: dropshopCollections?.length || 0,
      newsArticles: newsArticles?.length || 0,
    },
  });
}
