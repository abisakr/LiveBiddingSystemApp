import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

interface Blog {
  blogId: number;
  title: string;
  profilePicture: string | null;
  content: string;
  createdDate: string;
  categoryName: string;
  doctorName: string;
  blogPictureUrl: string;
  totalLikes: number;
  isLikedByUser: boolean;
}

interface BlogComment {
  blogCommentId: number;
  blogId: number;
  comment: string;
  name: string;
  createdDate: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const API_BASE_URL = 'https://localhost:7060';

export default function BlogsShared() {
  const { token } = useAuth(); 
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [newComment, setNewComment] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/Blogs/GetAll`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const result: ApiResponse<{ blogs: Blog[] }> = await response.json();
      if (result.success) {
        setBlogs(result.data.blogs);
      }
    } catch (error) {
      console.error("Error fetching blogs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewBlog = async (blogId: number) => {
    setLoading(true);
    try {
      const blogRes = await fetch(`${API_BASE_URL}/api/Blogs/Get/${blogId}`, {
  method: "GET",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  }
});
      const blogData: ApiResponse<Blog> = await blogRes.json();
      
      const commentRes = await fetch(`${API_BASE_URL}/api/BlogComments/ByBlog/${blogId}`);
      const commentData: ApiResponse<BlogComment[]> = await commentRes.json();

      if (blogData.success) {
        setSelectedBlog(blogData.data);
        setComments(commentData.data || []);
      }
    } catch (error) {
      console.error("Error fetching blog details:", error);
    } finally {
      setLoading(false);
    }
  };


  const handleToggleLike = async (blogId: number) => {
    if (!token) return alert("Please login to like posts.");
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/BlogLikes/ToggleLike`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ blogId: blogId }) 
      });
      
      const result = await response.json();
      
      if (result.success) {
        // 1. UPDATE THE LIST STATE
        setBlogs(prevBlogs => 
          prevBlogs.map(b => {
            if (b.blogId === blogId) {
              const newIsLiked = !b.isLikedByUser;
              return {
                ...b,
                isLikedByUser: newIsLiked,
                totalLikes: newIsLiked ? b.totalLikes + 1 : b.totalLikes - 1
              };
            }
            return b;
          })
        );

       
        setSelectedBlog(prev => {
          if (prev && prev.blogId === blogId) {
            const newIsLiked = !prev.isLikedByUser;
            return {
              ...prev,
              isLikedByUser: newIsLiked,
              totalLikes: newIsLiked ? prev.totalLikes + 1 : prev.totalLikes - 1
            };
          }
          return prev;
        });
      }
    } catch (error) {
      console.error("Error toggling like:", error);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedBlog || !token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/BlogComments/Add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          blogId: selectedBlog.blogId,
          comment: newComment
        })
      });
      if (response.ok) {
        toast.success("Comment added successfully!");
        setNewComment('');
        // Re-fetch only comments
        const commentRes = await fetch(`${API_BASE_URL}/api/BlogComments/ByBlog/${selectedBlog.blogId}`);
        const commentData: ApiResponse<BlogComment[]> = await commentRes.json();
        if (commentData.success) {
          setComments(commentData.data || []);
        }
      }
    } catch (error) {
      toast.error("Error adding comment");
    }
  };

  if (loading && blogs.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {selectedBlog ? (
        /* --- DETAILED VIEW --- */
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fadeIn">
          <div className="p-4 border-b">
            <button 
              onClick={() => setSelectedBlog(null)}
              className="flex items-center text-blue-600 hover:text-blue-800 font-medium transition"
            >
              <span className="mr-2">←</span> Back to all blogs
            </button>
          </div>
          
          <div className="relative h-[400px] w-full">
            <img 
              src={`${API_BASE_URL}${selectedBlog.blogPictureUrl}`} 
              alt={selectedBlog.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-8">
                <span className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-full uppercase">
                    {selectedBlog.categoryName}
                </span>
                <h1 className="text-4xl font-bold text-white mt-2">{selectedBlog.title}</h1>
            </div>
          </div>

          <div className="p-8">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8 pb-6 border-b">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                        {selectedBlog.doctorName.charAt(0)}
                    </div>
                    <div>
                        <p className="font-bold text-gray-900">Dr. {selectedBlog.doctorName}</p>
                        <p className="text-sm text-gray-500">{selectedBlog.createdDate}</p>
                    </div>
                </div>
                {/* BIG LIKE BUTTON IN DETAIL VIEW */}
                <button 
                    onClick={() => handleToggleLike(selectedBlog.blogId)}
                    className={`flex items-center gap-2 px-6 py-2 rounded-full border transition-all ${
                        selectedBlog.isLikedByUser 
                        ? 'bg-red-50 border-red-200 text-red-600 shadow-sm' 
                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                    }`}
                >
                    <span className="text-xl">{selectedBlog.isLikedByUser ? '❤️' : '🤍'}</span>
                    <span className="font-bold">{selectedBlog.totalLikes} Likes</span>
                </button>
            </div>

            <div className="prose prose-blue max-w-none text-gray-700 leading-relaxed text-lg whitespace-pre-line">
              {selectedBlog.content}
            </div>

            {/* Comment Section */}
            <div className="mt-12 bg-gray-50 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Discussion ({comments.length})</h3>
              <form onSubmit={handleAddComment} className="mb-10">
                <textarea 
                  className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition bg-white"
                  placeholder="Share your thoughts..."
                  rows={3}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
                <div className="flex justify-end mt-2">
                    <button className="bg-blue-600 text-white px-8 py-2.5 rounded-lg font-bold hover:bg-blue-700 transition shadow-md">
                        Post Comment
                    </button>
                </div>
              </form>

              <div className="space-y-4">
                {comments.map((c) => (
                  <div key={c.blogCommentId} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-gray-900">{c.name}</span>
                      <span className="text-xs text-gray-400">{c.createdDate}</span>
                    </div>
                    <p className="text-gray-600 italic">"{c.comment}"</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* --- LIST VIEW --- */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fadeIn">
          {blogs.map((blog) => (
            <div 
              key={blog.blogId} 
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col group"
            >
              <div className="relative h-52 overflow-hidden cursor-pointer" onClick={() => handleViewBlog(blog.blogId)}>
                <img 
                  src={`${API_BASE_URL}${blog.blogPictureUrl}`} 
                  alt={blog.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4">
                  <span className="bg-white/90 backdrop-blur-sm text-blue-600 text-xs font-bold px-3 py-1 rounded-full shadow-sm uppercase">
                    {blog.categoryName}
                  </span>
                </div>
              </div>
              
              <div className="p-6 flex-1 flex flex-col">
                <h3 
                  className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition cursor-pointer"
                  onClick={() => handleViewBlog(blog.blogId)}
                >
                  {blog.title}
                </h3>
                <p className="text-gray-500 text-sm line-clamp-3 mb-6 flex-1">
                  {blog.content}
                </p>
                
                <div className="pt-4 border-t flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 text-xs font-bold">
                        {blog.doctorName.charAt(0)}
                    </div>
                    <span className="text-sm font-medium text-gray-700">Dr. {blog.doctorName}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {/* MINI LIKE BUTTON IN LIST VIEW */}
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            handleToggleLike(blog.blogId);
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full border transition-all ${
                            blog.isLikedByUser 
                            ? 'bg-red-50 border-red-100 text-red-600' 
                            : 'bg-gray-50 border-gray-100 text-gray-400 hover:bg-gray-100'
                        }`}
                    >
                        <span className="text-sm">{blog.isLikedByUser ? '❤️' : '🤍'}</span>
                        <span className="text-xs font-bold">{blog.totalLikes}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}