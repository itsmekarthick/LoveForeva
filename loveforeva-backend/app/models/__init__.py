"""Import all models so Base.metadata.create_all discovers them"""
from app.models.user import User
from app.models.couple import Couple
from app.models.milestone import Milestone
from app.models.date_idea import DateIdea, DateExecution
from app.models.gift import Gift
from app.models.reminder import Reminder, ReminderSuggestion
from app.models.proposal import Proposal
from app.models.group import Group, GroupMember
from app.models.itinerary import Itinerary, ItineraryDay, ItineraryActivity, ItineraryExecution
from app.models.post import Post, PostLike, PostComment
from app.models.album import GroupAlbum, AlbumPhoto
from app.models.friendship import Friendship
from app.models.expense import Expense, ExpenseShare, Settlement
