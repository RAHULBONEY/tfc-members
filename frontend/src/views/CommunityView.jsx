import React, { useState } from "react";
import { Card } from "../components/ui/Card"; // Using your generic wrapper
import { Button } from "@/components/ui/Button";
import { Heart, MessageCircle, Share2, Send, Trophy, Target, Flame } from "lucide-react";

export default function CommunityView() {
    const [posts, setPosts] = useState([
        {
            id: "1",
            author: "Sarah Williams",
            initials: "SW",
            time: "2 hours ago",
            content: "Just completed my 100th workout this year! Feeling stronger than ever. Thanks to all the amazing trainers at APEX!",
            likes: 24,
            comments: 8,
            isLiked: false,
        },
        {
            id: "2",
            author: "Mike Johnson",
            initials: "MJ",
            time: "5 hours ago",
            content: "New PR on deadlifts today - 405lbs! The journey continues. Who's joining me for leg day tomorrow?",
            likes: 42,
            comments: 15,
            isLiked: true,
        },
    ]);

    const [newPost, setNewPost] = useState("");

    const handleLike = (id) => {
        setPosts(
            posts.map((p) =>
                p.id === id
                    ? {
                        ...p,
                        isLiked: !p.isLiked,
                        likes: p.isLiked ? p.likes - 1 : p.likes + 1,
                    }
                    : p
            )
        );
    };

    const handlePost = () => {
        if (!newPost.trim()) return;
        const post = {
            id: Date.now().toString(),
            author: "You",
            initials: "ME",
            time: "Just now",
            content: newPost,
            likes: 0,
            comments: 0,
            isLiked: false,
        };
        setPosts([post, ...posts]);
        setNewPost("");
    };

    return (
        <div className="space-y-6 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Header */}
            <div className="space-y-1">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Community</h1>
                <p className="text-muted-foreground">Connect with fellow members and share your journey</p>
            </div>

            {/* Leaderboard Cards */}
            <div className="grid md:grid-cols-3 gap-4">

            </div>

            {/* Create Post */}
            <Card className="relative overflow-hidden border-0 shadow-xl bg-gradient-to-br from-orange-500 via-orange-400 to-yellow-400">
                <div className="absolute inset-0 bg-black/30" />
                <div className="relative p-10 text-center">
                    <p className="text-5xl font-bold tracking-wide text-white drop-shadow">
                        COMING SOON...
                    </p>
                    <p className="text-sm mt-3 text-white/80">
                        We're working hard to bring this feature to you
                    </p>
                </div>
            </Card>



        </div>
    );
}