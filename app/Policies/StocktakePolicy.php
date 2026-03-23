<?php

namespace App\Policies;

use App\Models\Stocktake;
use App\Models\User;

class StocktakePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Stocktake $stocktake): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Stocktake $stocktake): bool
    {
        return true;
    }
}
