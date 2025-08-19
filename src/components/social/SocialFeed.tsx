import React, { useState, useRef } from 'react';
import { Heart, MessageCircle, Share2, Users, Trophy, TrendingUp, UserPlus, UserCheck, Star, Plus, Type, Image, Link, BarChart3, Globe, Users as UsersIcon, Lock, X, Upload, Tag } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Avatar } from '../ui/Avatar';
import { Workout, User } from '../../types';

interface SocialPost {
  id: string;
  userId: string;
  user: User;
  type: 'text' | 'photo' | 'video' | 'link' | 'poll';
  content: string;
  media?: {
    type: 'image' | 'video';
    url: string;
    thumbnail?: string;
  };
  link?: {
    url: string;
    title: string;
    description: string;
    image: string;
  };
  poll?: {
    question: string;
    options: string[];
    votes: Record<string, number>;
  };
  workout?: Workout;
  achievement?: {
    title: string;
    description: string;
    icon: string;
  };
  likes: string[]; // User IDs who liked
  comments: Comment[];
  createdAt: Date;
  isPublic: boolean;
  privacy: 'public' | 'friends' | 'private';
  taggedUsers: string[];
}

interface Comment {
  id: string;
  userId: string;
  user: User;
  content: string;
  createdAt: Date;
}

interface Friend {
  id: string;
  user: User;
  status: 'pending' | 'accepted' | 'blocked';
  mutualFriends: number;
}

interface SocialFeedProps {
  posts: SocialPost[];
  friends: Friend[];
  currentUser: User;
  onCreatePost: (post: Omit<SocialPost, 'id' | 'createdAt' | 'likes' | 'comments'>) => void;
  onLikePost: (postId: string) => void;
  onCommentPost: (postId: string, comment: Omit<Comment, 'id' | 'createdAt'>) => void;
  onAddFriend: (userId: string) => void;
  onAcceptFriend: (userId: string) => void;
  onRemoveFriend: (userId: string) => void;
}

export const SocialFeed: React.FC<SocialFeedProps> = ({
  posts,
  friends,
  currentUser,
  onCreatePost,
  onLikePost,
  onCommentPost,
  onAddFriend,
  onAcceptFriend,
  onRemoveFriend
}) => {
  const [activeTab, setActiveTab] = useState<'feed' | 'friends' | 'discover'>('feed');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  
  // Enhanced post creation state
  const [postType, setPostType] = useState<'text' | 'photo' | 'video' | 'link' | 'poll'>('text');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkPreview, setLinkPreview] = useState<any>(null);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [privacy, setPrivacy] = useState<'public' | 'friends' | 'private'>('public');
  const [taggedUsers, setTaggedUsers] = useState<string[]>([]);
  const [tagSearch, setTagSearch] = useState('');
  const [showTagSearch, setShowTagSearch] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<HTMLDivElement>(null);

  // Local posts management for demo
  const [localPosts, setLocalPosts] = useState<SocialPost[]>([]);
  const allPosts = [...localPosts, ...posts];

  const handleCreatePost = () => {
    if (newPostContent.trim() || mediaFiles.length > 0 || linkUrl || pollQuestion) {
      const newPost: Omit<SocialPost, 'id' | 'createdAt' | 'likes' | 'comments'> = {
        userId: currentUser.id,
        user: currentUser,
        type: postType,
        content: newPostContent,
        privacy,
        taggedUsers,
        isPublic: privacy === 'public'
      };

      // Add media if present
      if (mediaFiles.length > 0) {
        newPost.media = {
          type: mediaFiles[0].type.startsWith('image/') ? 'image' : 'video',
          url: mediaUrls[0],
          thumbnail: mediaUrls[0]
        };
      }

      // Add link if present
      if (linkUrl && linkPreview) {
        newPost.link = linkPreview;
      }

      // Add poll if present
      if (pollQuestion && pollOptions.filter(opt => opt.trim()).length >= 2) {
        newPost.poll = {
          question: pollQuestion,
          options: pollOptions.filter(opt => opt.trim()),
          votes: {}
        };
      }

      // Create local post
      const postWithId: SocialPost = {
        ...newPost,
        id: Date.now().toString(),
        createdAt: new Date(),
        likes: [],
        comments: []
      };

      setLocalPosts(prev => [postWithId, ...prev]);
      
      // Reset form
      resetPostForm();
      setShowCreatePost(false);
    }
  };

  const resetPostForm = () => {
    setNewPostContent('');
    setMediaFiles([]);
    setMediaUrls([]);
    setLinkUrl('');
    setLinkPreview(null);
    setPollQuestion('');
    setPollOptions(['', '']);
    setPrivacy('public');
    setTaggedUsers([]);
    setTagSearch('');
    setPostType('text');
  };

  const handleFileUpload = (files: FileList) => {
    const newFiles = Array.from(files);
    setMediaFiles(prev => [...prev, ...newFiles]);
    
    // Create preview URLs
    newFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setMediaUrls(prev => [...prev, e.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeMedia = (index: number) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
    setMediaUrls(prev => prev.filter((_, i) => i !== index));
  };

  const handleLinkPreview = async () => {
    if (linkUrl) {
      // Simple link preview (in real app, you'd call a link preview API)
      setLinkPreview({
        url: linkUrl,
        title: 'Link Preview',
        description: 'Link description will appear here',
        image: 'https://via.placeholder.com/300x200?text=Link+Preview'
      });
    }
  };

  const addPollOption = () => {
    setPollOptions(prev => [...prev, '']);
  };

  const removePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(prev => prev.filter((_, i) => i !== index));
    }
  };

  const updatePollOption = (index: number, value: string) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    setPollOptions(newOptions);
  };

  const handleTagSearch = (query: string) => {
    setTagSearch(query);
    setShowTagSearch(query.length > 0);
  };

  const addTaggedUser = (userId: string) => {
    if (!taggedUsers.includes(userId)) {
      setTaggedUsers(prev => [...prev, userId]);
    }
    setTagSearch('');
    setShowTagSearch(false);
  };

  const removeTaggedUser = (userId: string) => {
    setTaggedUsers(prev => prev.filter(id => id !== userId));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    dragRef.current?.classList.add('border-blue-500', 'bg-blue-50');
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragRef.current?.classList.remove('border-blue-500', 'bg-blue-50');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragRef.current?.classList.remove('border-blue-500', 'bg-blue-50');
    
    if (e.dataTransfer.files) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  const handleComment = (postId: string) => {
    if (newComment.trim()) {
      onCommentPost(postId, {
        userId: currentUser.id,
        user: currentUser,
        content: newComment
      });
      setNewComment('');
      setReplyingTo(null);
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const renderPost = (post: SocialPost) => {
    const isLiked = post.likes.includes(currentUser.id);
    const isOwnPost = post.userId === currentUser.id;

    return (
      <Card key={post.id} className="mb-6">
        {/* Post Header */}
        <div className="flex items-center space-x-3 mb-4">
          <Avatar user={post.user} size="md" />
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-900">{post.user.name}</span>
              {/* Legacy post type indicators for workout/achievement posts */}
              {post.achievement && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  <Trophy size={12} className="mr-1" />
                  Achievement
                </span>
              )}
              {post.workout && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  <Star size={12} className="mr-1" />
                  Workout
                </span>
              )}
              {/* Post type indicator */}
              {post.type !== 'text' && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  {post.type === 'photo' && <Image size={12} className="mr-1" />}
                  {post.type === 'video' && <Image size={12} className="mr-1" />}
                  {post.type === 'link' && <Link size={12} className="mr-1" />}
                  {post.type === 'poll' && <BarChart3 size={12} className="mr-1" />}
                  {post.type.charAt(0).toUpperCase() + post.type.slice(1)}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">{formatTimeAgo(post.createdAt)}</p>
          </div>
          {!isOwnPost && (
            <Button variant="outline" size="sm">
              <UserPlus size={16} />
            </Button>
          )}
        </div>

        {/* Post Content */}
        <div className="mb-4">
          <p className="text-gray-900 mb-3">{post.content}</p>
          
          {/* Media Content */}
          {post.media && (
            <div className="mb-3">
              {post.media.type === 'image' ? (
                <img 
                  src={post.media.url} 
                  alt="Post media" 
                  className="w-full rounded-lg max-h-96 object-cover"
                />
              ) : (
                <video 
                  src={post.media.url} 
                  controls 
                  className="w-full rounded-lg max-h-96"
                />
              )}
            </div>
          )}

          {/* Link Preview */}
          {post.link && (
            <div className="border border-gray-200 rounded-lg p-3 mb-3">
              <div className="flex space-x-3">
                <img 
                  src={post.link.image} 
                  alt="Link preview" 
                  className="w-20 h-20 object-cover rounded"
                />
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{post.link.title}</h4>
                  <p className="text-sm text-gray-600">{post.link.description}</p>
                  <p className="text-xs text-blue-600">{post.link.url}</p>
                </div>
              </div>
            </div>
          )}

          {/* Poll */}
          {post.poll && (
            <div className="border border-gray-200 rounded-lg p-4 mb-3">
              <h4 className="font-medium text-gray-900 mb-3">{post.poll.question}</h4>
              <div className="space-y-2">
                {post.poll.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input 
                      type="radio" 
                      name={`poll-${post.id}`} 
                      id={`poll-${post.id}-${index}`}
                      className="text-blue-600"
                    />
                    <label htmlFor={`poll-${post.id}-${index}`} className="text-sm text-gray-700">
                      {option}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tagged Users */}
          {post.taggedUsers.length > 0 && (
            <div className="flex items-center space-x-2 mb-3">
              <Tag size={16} className="text-gray-400" />
              <span className="text-sm text-gray-600">Tagged: </span>
              {post.taggedUsers.map(userId => (
                <span key={userId} className="text-sm text-blue-600 font-medium">
                  @{userId}
                </span>
              ))}
            </div>
          )}
          
          {post.workout && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">{post.workout.name}</h4>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Exercises:</span>
                  <p className="font-medium">{post.workout.exercises.length}</p>
                </div>
                <div>
                  <span className="text-gray-500">Duration:</span>
                  <p className="font-medium">{post.workout.duration} min</p>
                </div>
                <div>
                  <span className="text-gray-500">Date:</span>
                  <p className="font-medium">{new Date(post.workout.date).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          )}

          {post.achievement && (
            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-yellow-100 rounded-full">
                  <Trophy className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{post.achievement.title}</h4>
                  <p className="text-gray-600">{post.achievement.description}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Post Actions */}
        <div className="flex items-center justify-between border-t border-gray-100 pt-4">
          <div className="flex items-center space-x-6">
            <button
              onClick={() => onLikePost(post.id)}
              className={`flex items-center space-x-2 ${
                isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
              } transition-colors`}
            >
              <Heart size={20} className={isLiked ? 'fill-current' : ''} />
              <span>{post.likes.length}</span>
            </button>
            
            <button
              onClick={() => setReplyingTo(replyingTo === post.id ? null : post.id)}
              className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 transition-colors"
            >
              <MessageCircle size={20} />
              <span>{post.comments.length}</span>
            </button>

            <button className="flex items-center space-x-2 text-gray-500 hover:text-green-500 transition-colors">
              <Share2 size={20} />
              <span>Share</span>
            </button>
          </div>
        </div>

        {/* Comments */}
        {post.comments.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="space-y-3">
              {post.comments.map((comment) => (
                <div key={comment.id} className="flex space-x-3">
                  <Avatar user={comment.user} size="sm" />
                  <div className="flex-1">
                    <div className="bg-gray-50 rounded-lg px-3 py-2">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-gray-900">{comment.user.name}</span>
                        <span className="text-xs text-gray-500">{formatTimeAgo(comment.createdAt)}</span>
                      </div>
                      <p className="text-gray-700">{comment.content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add Comment */}
        {replyingTo === post.id && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex space-x-3">
              <Avatar user={currentUser} size="sm" />
              <div className="flex-1">
                <Input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  onKeyPress={(e) => e.key === 'Enter' && handleComment(post.id)}
                />
                <div className="flex justify-end mt-2 space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setReplyingTo(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleComment(post.id)}
                    disabled={!newComment.trim()}
                  >
                    Comment
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>
    );
  };

  const renderFriendsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Friends</h2>
        <Button>
          <UserPlus size={20} className="mr-2" />
          Find Friends
        </Button>
      </div>

      {/* Friend Requests */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Friend Requests</h3>
        <div className="space-y-3">
          {friends.filter(f => f.status === 'pending').map((friend) => (
            <Card key={friend.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Avatar user={friend.user} size="md" />
                  <div>
                    <h4 className="font-medium text-gray-900">{friend.user.name}</h4>
                    <p className="text-sm text-gray-500">{friend.mutualFriends} mutual friends</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button size="sm" onClick={() => onAcceptFriend(friend.id)}>
                    Accept
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => onRemoveFriend(friend.id)}>
                    Decline
                  </Button>
                </div>
              </div>
            </Card>
          ))}
          {friends.filter(f => f.status === 'pending').length === 0 && (
            <p className="text-gray-500 text-center py-4">No pending friend requests</p>
          )}
        </div>
      </div>

      {/* Current Friends */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Your Friends</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {friends.filter(f => f.status === 'accepted').map((friend) => (
            <Card key={friend.id} className="p-4">
              <div className="text-center">
                <Avatar user={friend.user} size="lg" className="mx-auto mb-3" />
                <h4 className="font-medium text-gray-900 mb-1">{friend.user.name}</h4>
                <p className="text-sm text-gray-500 mb-3">{friend.mutualFriends} mutual friends</p>
                <Button variant="outline" size="sm" onClick={() => onRemoveFriend(friend.id)}>
                  Remove Friend
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  const renderDiscoverTab = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Discover People</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* This would be populated with suggested users */}
          <Card className="p-4 text-center">
            <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-3" />
            <h4 className="font-medium text-gray-900 mb-1">Suggested User</h4>
            <p className="text-sm text-gray-500 mb-3">5 mutual friends</p>
            <Button size="sm">
              <UserPlus size={16} className="mr-2" />
              Add Friend
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Social Feed</h1>
          <p className="text-gray-600 mt-1">Connect with friends and share your fitness journey</p>
        </div>
        <Button onClick={() => setShowCreatePost(true)}>
          <Plus size={20} className="mr-2" />
          Create Post
        </Button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'feed', label: 'Feed', icon: TrendingUp },
            { id: 'friends', label: 'Friends', icon: Users },
            { id: 'discover', label: 'Discover', icon: UserPlus }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'feed' && (
        <div>
          {allPosts.length === 0 ? (
            <Card className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
              <p className="text-gray-600 mb-6">Be the first to share your fitness journey!</p>
              <Button onClick={() => setShowCreatePost(true)}>
                Create Your First Post
              </Button>
            </Card>
          ) : (
            allPosts.map(renderPost)
          )}
        </div>
      )}

      {activeTab === 'friends' && renderFriendsTab()}
      {activeTab === 'discover' && renderDiscoverTab()}

      {/* Enhanced Create Post Modal */}
      {showCreatePost && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900">Create Post</h3>
              <button
                onClick={() => {
                  setShowCreatePost(false);
                  resetPostForm();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            {/* Post Type Tabs */}
            <div className="flex border-b border-gray-200">
              {[
                { id: 'text', label: 'Text', icon: Type },
                { id: 'photo', label: 'Photo/Video', icon: Image },
                { id: 'link', label: 'Link', icon: Link },
                { id: 'poll', label: 'Poll', icon: BarChart3 }
              ].map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => setPostType(type.id as any)}
                    className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 border-b-2 font-medium text-sm ${
                      postType === type.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{type.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Content Area */}
            <div className="p-6 space-y-6">
              {/* Text Content */}
              <div>
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="What's on your mind?"
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={4}
                />
              </div>

              {/* Media Upload */}
              {postType === 'photo' && (
                <div className="space-y-4">
                  {/* Drag & Drop Area */}
                  <div
                    ref={dragRef}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={48} className="mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 mb-2">Drag and drop photos or videos here</p>
                    <p className="text-sm text-gray-500">or click to browse</p>
                  </div>

                  {/* File Input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                    className="hidden"
                  />

                  {/* Media Previews */}
                  {mediaUrls.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {mediaUrls.map((url, index) => (
                        <div key={index} className="relative">
                          <img
                            src={url}
                            alt={`Media ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          <button
                            onClick={() => removeMedia(index)}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Link Input */}
              {postType === 'link' && (
                <div className="space-y-4">
                  <div className="flex space-x-2">
                    <Input
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="Enter URL..."
                      className="flex-1"
                    />
                    <Button onClick={handleLinkPreview} disabled={!linkUrl}>
                      Preview
                    </Button>
                  </div>
                  
                  {linkPreview && (
                    <div className="border border-gray-200 rounded-lg p-3">
                      <div className="flex space-x-3">
                        <img 
                          src={linkPreview.image} 
                          alt="Link preview" 
                          className="w-20 h-20 object-cover rounded"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{linkPreview.title}</h4>
                          <p className="text-sm text-gray-600">{linkPreview.description}</p>
                          <p className="text-xs text-blue-600">{linkPreview.url}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Poll Creation */}
              {postType === 'poll' && (
                <div className="space-y-4">
                  <Input
                    value={pollQuestion}
                    onChange={(e) => setPollQuestion(e.target.value)}
                    placeholder="Ask a question..."
                    className="w-full"
                  />
                  
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700">Poll Options</label>
                    {pollOptions.map((option, index) => (
                      <div key={index} className="flex space-x-2">
                        <Input
                          value={option}
                          onChange={(e) => updatePollOption(index, e.target.value)}
                          placeholder={`Option ${index + 1}`}
                          className="flex-1"
                        />
                        {pollOptions.length > 2 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removePollOption(index)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <X size={16} />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={addPollOption}
                      disabled={pollOptions.length >= 6}
                    >
                      Add Option
                    </Button>
                  </div>
                </div>
              )}

              {/* Privacy Settings */}
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">Privacy:</label>
                <select
                  value={privacy}
                  onChange={(e) => setPrivacy(e.target.value as any)}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="public">
                    <Globe size={16} className="mr-2" />
                    Public
                  </option>
                  <option value="friends">
                    <UsersIcon size={16} className="mr-2" />
                    Friends
                  </option>
                  <option value="private">
                    <Lock size={16} className="mr-2" />
                    Private
                  </option>
                </select>
              </div>

              {/* Tagging */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-gray-700">Tag People:</label>
                
                {/* Tagged Users Display */}
                {taggedUsers.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {taggedUsers.map(userId => (
                      <span
                        key={userId}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                      >
                        @{userId}
                        <button
                          onClick={() => removeTaggedUser(userId)}
                          className="ml-2 text-blue-600 hover:text-blue-800"
                        >
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Tag Search */}
                <div className="relative">
                  <Input
                    value={tagSearch}
                    onChange={(e) => handleTagSearch(e.target.value)}
                    placeholder="Search people to tag..."
                    className="w-full"
                  />
                  
                  {showTagSearch && (
                    <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                      {/* Mock users for demo - in real app, this would search your user database */}
                      {['john_doe', 'jane_smith', 'fitness_guru', 'workout_buddy'].map(userId => (
                        <button
                          key={userId}
                          onClick={() => addTaggedUser(userId)}
                          className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2"
                        >
                          <div className="w-8 h-8 bg-gray-200 rounded-full" />
                          <span className="text-sm text-gray-900">@{userId}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={() => {
                  setShowCreatePost(false);
                  resetPostForm();
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreatePost}
                disabled={!newPostContent.trim() && mediaFiles.length === 0 && !linkUrl && !pollQuestion}
              >
                Post
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 