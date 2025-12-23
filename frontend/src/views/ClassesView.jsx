// src/views/ClassesView.jsx
import React, { useMemo } from "react";
import { Users, Clock, TrendingUp, Heart } from "lucide-react";

import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";

import { useClasses } from "../hooks/useClasses";

const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
        case "Beginner":
            return "bg-green-500/10 text-green-500 border-green-500/20";
        case "Intermediate":
            return "bg-primary/10 text-primary border-primary/20";
        case "Advanced":
            return "bg-destructive/10 text-destructive border-destructive/20";
        default:
            return "bg-secondary";
    }
};

const ClassesView = () => {
    const {
        myClasses,
        availableClasses,
        classes,
        loading,
        error,
        joinClass,
        leaveClass,
    } = useClasses();

    // simple "favorites" count placeholder (no per-class hearts in this design)
    const favoritesCount = useMemo(() => myClasses.length, [myClasses]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[70vh]">
                <Card className="relative w-full overflow-hidden border-0 shadow-xl bg-gradient-to-br from-orange-500 via-orange-400 to-yellow-400">
                    <div className="absolute inset-0 bg-black/30" />
                    <div className="relative py-16 text-center">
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

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-[70vh]">
                <Card className="relative w-full overflow-hidden border-0 shadow-xl bg-gradient-to-br from-orange-500 via-orange-400 to-yellow-400">
                    <div className="absolute inset-0 bg-black/30" />
                    <div className="relative py-16 text-center">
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

    return (
        <div className="p-4 md:p-8 space-y-6">
            {/* Header */}
            <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-bold">Classes</h1>
                <p className="text-muted-foreground">Join or leave classes anytime</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Users className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{myClasses.length}</p>
                            <p className="text-xs text-muted-foreground">Joined</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Clock className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{classes.length}</p>
                            <p className="text-xs text-muted-foreground">This Month</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{classes.length}</p>
                            <p className="text-xs text-muted-foreground">Total</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Heart className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{favoritesCount}</p>
                            <p className="text-xs text-muted-foreground">Favorites</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* My Classes */}
            {myClasses.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-xl font-bold">My Classes</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                        {myClasses.map((gymClass) => (
                            <Card
                                key={gymClass.id}
                                className="p-6 border-primary/50"
                            >
                                <div className="space-y-4">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h4 className="font-bold text-lg">{gymClass.name}</h4>
                                            <p className="text-sm text-muted-foreground">
                                                {gymClass.instructor}
                                            </p>
                                        </div>
                                        <Badge
                                            className={getDifficultyColor(gymClass.difficulty)}
                                            variant="outline"
                                        >
                                            {gymClass.difficulty}
                                        </Badge>
                                    </div>

                                    <div className="space-y-2 text-sm">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Clock className="w-4 h-4" />
                                            <span>
                                                {gymClass.time} • {gymClass.duration}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Users className="w-4 h-4" />
                                            <span>
                                                {gymClass.spotsLeft} spots left of{" "}
                                                {gymClass.totalSpots}
                                            </span>
                                        </div>
                                    </div>

                                    <Button
                                        onClick={() => leaveClass(gymClass.id)}
                                        variant="outline"
                                        className="w-full"
                                    >
                                        Leave Class
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Available Classes */}
            <div className="space-y-4">
                <h3 className="text-xl font-bold">Available Classes</h3>
                <div className="grid md:grid-cols-2 gap-4">
                    {availableClasses.map((gymClass) => (
                        <Card key={gymClass.id} className="p-6">
                            <div className="space-y-4">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h4 className="font-bold text-lg">{gymClass.name}</h4>
                                        <p className="text-sm text-muted-foreground">
                                            {gymClass.instructor}
                                        </p>
                                    </div>
                                    <Badge
                                        className={getDifficultyColor(gymClass.difficulty)}
                                        variant="outline"
                                    >
                                        {gymClass.difficulty}
                                    </Badge>
                                </div>

                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Clock className="w-4 h-4" />
                                        <span>
                                            {gymClass.time} • {gymClass.duration}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Users className="w-4 h-4" />
                                        <span>
                                            {gymClass.spotsLeft} spots left of{" "}
                                            {gymClass.totalSpots}
                                        </span>
                                    </div>
                                </div>

                                <Button
                                    onClick={() => joinClass(gymClass.id)}
                                    className="w-full"
                                    disabled={gymClass.spotsLeft === 0}
                                >
                                    {gymClass.spotsLeft === 0 ? "Class Full" : "Join Class"}
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ClassesView;
