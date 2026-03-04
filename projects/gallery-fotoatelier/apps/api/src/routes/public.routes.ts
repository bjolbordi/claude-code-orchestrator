import { Router } from 'express';
import { listArtists } from '../controllers/artist.controller';
import { listArtworks, getArtworkBySlug } from '../controllers/artwork.controller';
import { listExhibitions, getExhibitionBySlug } from '../controllers/exhibition.controller';
import { listArtFairs, getArtFairBySlug } from '../controllers/art-fair.controller';
import { listTeam } from '../controllers/team.controller';
import { listCategories } from '../controllers/category.controller';
import { listDropshop, getDropshopBySlug } from '../controllers/dropshop.controller';
import { listNews, getNewsBySlug } from '../controllers/news.controller';
import { listFAQ } from '../controllers/faq.controller';
import { getSettings } from '../controllers/settings.controller';
import { listReviewsByArtwork } from '../controllers/review.controller';
import { addSubscriber } from '../controllers/subscriber.controller';
import { createConversation, addMessage } from '../controllers/conversation.controller';
import { createOrder } from '../controllers/order.controller';

export const publicRoutes = Router();

// Artists
publicRoutes.get('/artists', listArtists);

// Artworks
publicRoutes.get('/artworks', listArtworks);
publicRoutes.get('/artworks/:slug', getArtworkBySlug);

// Exhibitions
publicRoutes.get('/exhibitions', listExhibitions);
publicRoutes.get('/exhibitions/:slug', getExhibitionBySlug);

// Art Fairs
publicRoutes.get('/art-fairs', listArtFairs);
publicRoutes.get('/art-fairs/:slug', getArtFairBySlug);

// Team
publicRoutes.get('/team', listTeam);

// Categories
publicRoutes.get('/categories', listCategories);

// Dropshop
publicRoutes.get('/dropshop', listDropshop);
publicRoutes.get('/dropshop/:slug', getDropshopBySlug);

// News
publicRoutes.get('/news', listNews);
publicRoutes.get('/news/:slug', getNewsBySlug);

// FAQ
publicRoutes.get('/faq', listFAQ);

// Settings
publicRoutes.get('/settings', getSettings);

// Reviews (public - visible only)
publicRoutes.get('/reviews/:artworkId', listReviewsByArtwork);

// Newsletter
publicRoutes.post('/subscribers', addSubscriber);

// Contact
publicRoutes.post('/conversations', createConversation);
publicRoutes.post('/conversations/:id/messages', addMessage);

// Orders (checkout)
publicRoutes.post('/orders', createOrder);
