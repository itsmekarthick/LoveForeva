import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import {
  fetchFriends, fetchPendingRequests, fetchSentRequests,
  sendFriendRequest, acceptRequest, declineRequest, unfriend,
  searchUsers, clearSearch,
} from '../redux/slices/friendsSlice';

const TABS = ['Friends', 'Requests', 'Find People'] as const;
type Tab = typeof TABS[number];

const FriendsPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { friends, pendingRequests, sentRequests, searchResults, loading, searchLoading } = useSelector((state: RootState) => state.friends);
  const [tab, setTab] = useState<Tab>('Friends');
  const [query, setQuery] = useState('');

  useEffect(() => {
    dispatch(fetchFriends());
    dispatch(fetchPendingRequests());
    dispatch(fetchSentRequests());
  }, [dispatch]);

  // Debounced search
  useEffect(() => {
    if (tab !== 'Find People') return;
    if (query.trim().length < 1) { dispatch(clearSearch()); return; }
    const timer = setTimeout(() => { dispatch(searchUsers(query.trim())); }, 300);
    return () => clearTimeout(timer);
  }, [query, tab, dispatch]);

  const handleSendRequest = useCallback(async (userId: string) => {
    await dispatch(sendFriendRequest(userId));
    dispatch(searchUsers(query.trim()));
  }, [dispatch, query]);

  const handleAccept = useCallback(async (id: string) => {
    await dispatch(acceptRequest(id));
    dispatch(fetchFriends());
    dispatch(fetchPendingRequests());
  }, [dispatch]);

  const handleDecline = useCallback((id: string) => { dispatch(declineRequest(id)); }, [dispatch]);
  const handleUnfriend = useCallback((id: string) => {
    if (window.confirm('Remove this friend?')) dispatch(unfriend(id));
  }, [dispatch]);

  const Avatar: React.FC<{ name: string; url?: string | null }> = ({ name, url }) => (
    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-pink-300 to-purple-400 flex items-center justify-center text-white font-bold overflow-hidden flex-shrink-0">
      {url ? <img src={url} alt="" className="w-full h-full object-cover" /> : name.charAt(0).toUpperCase()}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50/30 to-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900">Friends</h1>
        <p className="text-sm text-gray-500 mt-0.5">Connect with people you know</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-white/80 border border-gray-100 p-1 rounded-xl shadow-sm">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              tab === t ? 'bg-white text-pink-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t}
            {t === 'Requests' && pendingRequests.length > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 text-xs bg-pink-500 text-white rounded-full">
                {pendingRequests.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Friends Tab */}
      {tab === 'Friends' && (
        loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-500" /></div>
        ) : friends.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">👫</div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No friends yet</h3>
            <p className="text-gray-500 mb-4">Search for people to connect with!</p>
            <button onClick={() => setTab('Find People')} className="px-6 py-2.5 bg-pink-500 text-white font-semibold rounded-lg">
              Find People
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {friends.map((f) => (
              <div key={f.id} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                <Avatar name={f.friend.first_name} url={f.friend.avatar_url} />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{f.friend.first_name} {f.friend.last_name}</p>
                  {f.friend.username && <p className="text-xs text-gray-400">@{f.friend.username}</p>}
                </div>
                <button onClick={() => handleUnfriend(f.id)} className="text-xs text-red-500 hover:text-red-600 font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors">
                  Unfriend
                </button>
              </div>
            ))}
          </div>
        )
      )}

      {/* Requests Tab */}
      {tab === 'Requests' && (
        <div className="space-y-6">
          {/* Incoming */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Incoming Requests ({pendingRequests.length})
            </h3>
            {pendingRequests.length === 0 ? (
              <p className="text-gray-400 text-sm py-4">No pending requests</p>
            ) : (
              <div className="space-y-2">
                {pendingRequests.map((r) => (
                  <div key={r.id} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                    <Avatar name={r.from?.first_name || '?'} url={r.from?.avatar_url} />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{r.from?.first_name} {r.from?.last_name}</p>
                      {r.from?.username && <p className="text-xs text-gray-400">@{r.from.username}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleAccept(r.id)} className="px-3 py-1.5 bg-pink-500 text-white text-xs font-semibold rounded-lg">
                        Accept
                      </button>
                      <button onClick={() => handleDecline(r.id)} className="px-3 py-1.5 bg-gray-100 text-gray-600 text-xs font-semibold rounded-lg">
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sent */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Sent Requests ({sentRequests.length})
            </h3>
            {sentRequests.length === 0 ? (
              <p className="text-gray-400 text-sm py-4">No sent requests</p>
            ) : (
              <div className="space-y-2">
                {sentRequests.map((r) => (
                  <div key={r.id} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                    <Avatar name={r.to?.first_name || '?'} url={r.to?.avatar_url} />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{r.to?.first_name} {r.to?.last_name}</p>
                      <p className="text-xs text-gray-400">Pending</p>
                    </div>
                    <button onClick={() => handleDecline(r.id)} className="text-xs text-gray-500 hover:text-red-500 font-medium px-3 py-1.5 rounded-lg hover:bg-gray-50">
                      Cancel
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Find People Tab */}
      {tab === 'Find People' && (
        <div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, username, or email..."
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 mb-4 transition-all"
            autoFocus
          />

          {searchLoading ? (
            <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500" /></div>
          ) : query.trim().length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-5xl mb-3">🔍</div>
              <p>Type a name to search</p>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p>No users found for "{query}"</p>
            </div>
          ) : (
            <div className="space-y-2">
              {searchResults.map((u) => (
                <div key={u.id} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                  <Avatar name={u.first_name} url={u.avatar_url} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{u.first_name} {u.last_name}</p>
                    {u.username && <p className="text-xs text-gray-400">@{u.username}</p>}
                  </div>
                  {u.friendship_status === 'accepted' ? (
                    <span className="text-xs text-green-600 font-medium px-3 py-1.5 bg-green-50 rounded-lg">Friends</span>
                  ) : u.friendship_status === 'pending_sent' ? (
                    <span className="text-xs text-gray-400 font-medium px-3 py-1.5 bg-gray-50 rounded-lg">Requested</span>
                  ) : u.friendship_status === 'pending_received' ? (
                    <button onClick={() => u.friendship_id && handleAccept(u.friendship_id)} className="px-3 py-1.5 bg-pink-500 text-white text-xs font-semibold rounded-lg">
                      Accept
                    </button>
                  ) : (
                    <button onClick={() => handleSendRequest(u.id)} className="px-3 py-1.5 bg-gradient-to-r from-pink-500 to-pink-600 text-white text-xs font-semibold rounded-lg">
                      Add Friend
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
};

export default FriendsPage;
