import { Router } from 'express';
import { adminAuth } from '../middleware/admin-auth.middleware';

// Controllers
import { listAllArtists, createArtist, updateArtist, deleteArtist } from '../controllers/artist.controller';
import { listAllArtworks, createArtwork, updateArtwork, deleteArtwork } from '../controllers/artwork.controller';
import { listAllExhibitions, createExhibition, updateExhibition, deleteExhibition } from '../controllers/exhibition.controller';
import { listAllArtFairs, createArtFair, updateArtFair, deleteArtFair } from '../controllers/art-fair.controller';
import { listTeam, createTeamMember, updateTeamMember, deleteTeamMember, reorderTeam } from '../controllers/team.controller';
import { listAllCategories, createCategory, updateCategory, deleteCategory, reorderCategories, addSubcategory, updateSubcategory, deleteSubcategory } from '../controllers/category.controller';
import { listAllDropshop, createDropshop, updateDropshop, deleteDropshop } from '../controllers/dropshop.controller';
import { listAllNews, createNews, updateNews, deleteNews } from '../controllers/news.controller';
import { listAllFAQ, createFAQ, updateFAQ, deleteFAQ, reorderFAQ } from '../controllers/faq.controller';
import { getSettings, updateSettings } from '../controllers/settings.controller';
import { listAllReviews, createReview, updateReview, deleteReview, toggleReviewVisibility } from '../controllers/review.controller';
import { listOrders, updateOrderStatus, updateOrderTracking } from '../controllers/order.controller';
import { listConversations, addMessage, resolveConversation, reopenConversation, markRead } from '../controllers/conversation.controller';
import { listSubscribers, removeSubscriber } from '../controllers/subscriber.controller';
import { getActivityLog } from '../controllers/activity-log.controller';
import { seedDatabase } from '../controllers/seed.controller';

export const adminRoutes = Router();

// All admin routes require auth
adminRoutes.use(adminAuth);

// Artists
adminRoutes.get('/artists', listAllArtists);
adminRoutes.post('/artists', createArtist);
adminRoutes.put('/artists/:id', updateArtist);
adminRoutes.delete('/artists/:id', deleteArtist);

// Artworks
adminRoutes.get('/artworks', listAllArtworks);
adminRoutes.post('/artworks', createArtwork);
adminRoutes.put('/artworks/:id', updateArtwork);
adminRoutes.delete('/artworks/:id', deleteArtwork);

// Exhibitions
adminRoutes.get('/exhibitions', listAllExhibitions);
adminRoutes.post('/exhibitions', createExhibition);
adminRoutes.put('/exhibitions/:id', updateExhibition);
adminRoutes.delete('/exhibitions/:id', deleteExhibition);

// Art Fairs
adminRoutes.get('/art-fairs', listAllArtFairs);
adminRoutes.post('/art-fairs', createArtFair);
adminRoutes.put('/art-fairs/:id', updateArtFair);
adminRoutes.delete('/art-fairs/:id', deleteArtFair);

// Team
adminRoutes.get('/team', listTeam);
adminRoutes.post('/team', createTeamMember);
adminRoutes.put('/team/reorder', reorderTeam);
adminRoutes.put('/team/:id', updateTeamMember);
adminRoutes.delete('/team/:id', deleteTeamMember);

// Categories
adminRoutes.get('/categories', listAllCategories);
adminRoutes.post('/categories', createCategory);
adminRoutes.put('/categories/reorder', reorderCategories);
adminRoutes.put('/categories/:id', updateCategory);
adminRoutes.delete('/categories/:id', deleteCategory);
adminRoutes.post('/categories/:id/subcategories', addSubcategory);
adminRoutes.put('/categories/:id/subcategories/:subId', updateSubcategory);
adminRoutes.delete('/categories/:id/subcategories/:subId', deleteSubcategory);

// Dropshop
adminRoutes.get('/dropshop', listAllDropshop);
adminRoutes.post('/dropshop', createDropshop);
adminRoutes.put('/dropshop/:id', updateDropshop);
adminRoutes.delete('/dropshop/:id', deleteDropshop);

// News
adminRoutes.get('/news', listAllNews);
adminRoutes.post('/news', createNews);
adminRoutes.put('/news/:id', updateNews);
adminRoutes.delete('/news/:id', deleteNews);

// FAQ
adminRoutes.get('/faq', listAllFAQ);
adminRoutes.post('/faq', createFAQ);
adminRoutes.put('/faq/reorder', reorderFAQ);
adminRoutes.put('/faq/:id', updateFAQ);
adminRoutes.delete('/faq/:id', deleteFAQ);

// Settings
adminRoutes.get('/settings', getSettings);
adminRoutes.put('/settings', updateSettings);

// Reviews
adminRoutes.get('/reviews', listAllReviews);
adminRoutes.post('/reviews', createReview);
adminRoutes.put('/reviews/:id', updateReview);
adminRoutes.put('/reviews/:id/toggle-visibility', toggleReviewVisibility);
adminRoutes.delete('/reviews/:id', deleteReview);

// Orders
adminRoutes.get('/orders', listOrders);
adminRoutes.put('/orders/:id/status', updateOrderStatus);
adminRoutes.put('/orders/:id/tracking', updateOrderTracking);

// Conversations
adminRoutes.get('/conversations', listConversations);
adminRoutes.post('/conversations/:id/messages', addMessage);
adminRoutes.put('/conversations/:id/resolve', resolveConversation);
adminRoutes.put('/conversations/:id/reopen', reopenConversation);
adminRoutes.put('/conversations/:id/read', markRead);

// Subscribers
adminRoutes.get('/subscribers', listSubscribers);
adminRoutes.delete('/subscribers/:id', removeSubscriber);

// Activity Log
adminRoutes.get('/activity-log', getActivityLog);

// Seed (initial data)
adminRoutes.post('/seed', seedDatabase);
