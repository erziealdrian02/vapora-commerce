<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Seed the users table.
     */
    public function run(): void
    {
        $users = [
            [
                'name'              => 'Admin Vaporix',
                'email'             => 'admin@vaporix.test',
                'email_verified_at' => now(),
                'password'          => Hash::make('password'),
                'role'              => 'super_admin',
                'status'            => 'active',
            ],
            [
                'name'              => 'Kasir Cabang 1',
                'email'             => 'kasir1@vaporix.test',
                'email_verified_at' => now(),
                'password'          => Hash::make('password'),
                'role'              => 'staff',
                'status'            => 'active',
            ],
            [
                'name'              => 'Budi Santoso',
                'email'             => 'budi@example.com',
                'email_verified_at' => now(),
                'password'          => Hash::make('password'),
                'phone'             => '+62 812-1111-2222',
                'address'           => 'Jl. Sudirman No. 10, Jakarta Pusat',
                'role'              => 'customer',
                'status'            => 'active',
            ],
            [
                'name'              => 'Siti Aminah',
                'email'             => 'siti@example.com',
                'email_verified_at' => null,
                'password'          => Hash::make('password'),
                'phone'             => '+62 813-3333-4444',
                'address'           => 'Jl. Gatot Subroto No. 25, Bandung',
                'role'              => 'customer',
                'status'            => 'inactive',
            ],
        ];

        foreach ($users as $userData) {
            User::updateOrCreate(
                ['email' => $userData['email']],
                $userData
            );
        }
    }
}
