import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../redux/store';
import { fetchGroup } from '../../redux/slices/groupsSlice';
import {
  fetchAlbums, fetchAlbum, createAlbum, addPhoto, clearCurrentAlbum, clearAlbums,
  fetchPersonalAlbums, fetchPersonalAlbum, createPersonalAlbum, addPersonalPhoto,
} from '../../redux/slices/gallerySlice';
import Card from '../../components/Card';
import ImageUpload from '../../components/ImageUpload';
import { uploadImages, getImageUrl } from '../../services/imageUpload';

interface GroupGalleryPageProps {
  personalMode?: boolean;
}

const GroupGalleryPage: React.FC<GroupGalleryPageProps> = ({ personalMode = false }) => {
  const { groupId } = useParams<{ groupId: string }>();
  const isPersonal = personalMode || !groupId;
  const dispatch = useDispatch<AppDispatch>();
  const { currentGroup } = useSelector((state: RootState) => state.groups);
  const { albums, currentAlbum, loading } = useSelector((state: RootState) => state.gallery);
  const [showCreateAlbum, setShowCreateAlbum] = useState(false);
  const [albumTitle, setAlbumTitle] = useState('');
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);

  useEffect(() => {
    if (isPersonal) {
      dispatch(fetchPersonalAlbums());
    } else if (groupId) {
      dispatch(fetchGroup(groupId));
      dispatch(fetchAlbums(groupId));
    }
    return () => { dispatch(clearAlbums()); };
  }, [dispatch, groupId, isPersonal]);

  useEffect(() => {
    if (selectedAlbumId) {
      if (isPersonal) {
        dispatch(fetchPersonalAlbum(selectedAlbumId));
      } else if (groupId) {
        dispatch(fetchAlbum({ groupId, albumId: selectedAlbumId }));
      }
    }
  }, [dispatch, groupId, selectedAlbumId, isPersonal]);

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!albumTitle.trim()) return;
    if (isPersonal) {
      await dispatch(createPersonalAlbum({ title: albumTitle.trim() }));
    } else if (groupId) {
      await dispatch(createAlbum({ groupId, data: { title: albumTitle.trim() } }));
    }
    setShowCreateAlbum(false);
    setAlbumTitle('');
  };

  const handleUploadPhotos = async (files: File[]) => {
    if (!selectedAlbumId) return;
    try {
      const urls = await uploadImages(files);
      for (const url of urls) {
        if (isPersonal) {
          await dispatch(addPersonalPhoto({ albumId: selectedAlbumId, data: { image_url: url } }));
        } else if (groupId) {
          await dispatch(addPhoto({ groupId, albumId: selectedAlbumId, data: { image_url: url } }));
        }
      }
    } catch (err) {
      console.error('Failed to upload photos:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50/30 to-gray-50">
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            {isPersonal ? 'My Gallery' : currentGroup?.name ? `${currentGroup.name} - Gallery` : 'Gallery'}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Organize your photos in albums</p>
        </div>
        <button
          onClick={() => setShowCreateAlbum(true)}
          className="px-5 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-pink-200 transition-all duration-300"
        >
          + New Album
        </button>
      </div>

      {showCreateAlbum && (
        <Card variant="elevated" className="mb-6">
          <form onSubmit={handleCreateAlbum} className="flex gap-3">
            <input
              type="text"
              value={albumTitle}
              onChange={(e) => setAlbumTitle(e.target.value)}
              placeholder="Album title..."
              className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
            />
            <button type="submit" className="px-4 py-2 bg-pink-500 text-white text-sm rounded-lg">Create</button>
            <button type="button" onClick={() => setShowCreateAlbum(false)} className="px-4 py-2 text-gray-600 text-sm">Cancel</button>
          </form>
        </Card>
      )}

      {/* Album view with photos */}
      {selectedAlbumId && currentAlbum ? (
        <div>
          <button onClick={() => { setSelectedAlbumId(null); dispatch(clearCurrentAlbum()); }} className="text-sm text-pink-500 mb-4 hover:underline">
            ← Back to albums
          </button>
          <h2 className="text-xl font-semibold mb-4">{currentAlbum.title}</h2>

          <div className="mb-6">
            <ImageUpload onUpload={handleUploadPhotos} multiple maxFiles={20} preview={false} />
          </div>

          {currentAlbum.photos.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-3">🖼️</div>
              <p className="text-gray-500">No photos yet. Upload some!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {currentAlbum.photos.map((photo) => (
                <div key={photo.id} className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                  <img
                    src={getImageUrl(photo.thumbnail_url || photo.image_url)}
                    alt={photo.caption || ''}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Albums grid */
        loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-500" />
          </div>
        ) : albums.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🖼️</div>
            <h3 className="text-lg font-semibold text-gray-700">No albums yet</h3>
            <p className="text-gray-500">Create an album to start sharing photos!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {albums.map((album) => (
              <button
                key={album.id}
                onClick={() => setSelectedAlbumId(album.id)}
                className="text-left bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden"
              >
                <div className="aspect-square bg-gradient-to-br from-pink-100 to-purple-100">
                  {album.cover_image_url && (
                    <img src={getImageUrl(album.cover_image_url)} alt="" className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm text-gray-900 truncate">{album.title}</p>
                  <p className="text-xs text-gray-500">{album.photo_count} photo{album.photo_count !== 1 ? 's' : ''}</p>
                </div>
              </button>
            ))}
          </div>
        )
      )}
    </div>
    </div>
  );
};

export default GroupGalleryPage;
