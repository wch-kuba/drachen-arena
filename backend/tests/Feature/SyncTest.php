<?php

namespace Tests\Feature;

use App\Models\Device;
use App\Models\Player;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SyncTest extends TestCase
{
    use RefreshDatabase;

    private const DEVICE_A = 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa';

    private const DEVICE_B = 'bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb';

    private function state(int $crystals = 0, array $dragons = []): array
    {
        return [
            'schema' => 3,
            'profile' => ['childName' => 'Leo', 'crystals' => $crystals, 'dragons' => $dragons],
            'progress' => (object) [],
        ];
    }

    private function register(string $deviceId, ?array $state = null): string
    {
        return $this->postJson('/api/register', ['deviceId' => $deviceId, 'childName' => 'Leo', 'state' => $state])
            ->assertSuccessful()
            ->json('token');
    }

    public function test_register_creates_a_player_with_the_devices_state(): void
    {
        $res = $this->postJson('/api/register', [
            'deviceId' => self::DEVICE_A,
            'childName' => 'Leo',
            'state' => $this->state(240, [['id' => 'd1', 'kind' => 'aqua', 'name' => 'Funki', 'stage' => 'young']]),
        ]);

        $res->assertCreated()->assertJson(['rev' => 1, 'hasLogin' => false]);
        $player = Player::sole();
        $this->assertSame(['Leo', 240, 1, 3], [$player->child_name, $player->crystals, $player->dragons, $player->schema]);
        $this->assertNull($player->login);
        // Only the hash is stored.
        $this->assertSame(Device::hashToken($res->json('token')), Device::sole()->token_hash);
    }

    public function test_registering_a_known_device_keeps_its_player_and_rotates_the_token(): void
    {
        $first = $this->register(self::DEVICE_A, $this->state(10));
        $second = $this->register(self::DEVICE_A);

        $this->assertNotSame($first, $second);
        $this->assertSame(1, Player::count());
        $this->getJson('/api/state', ['Authorization' => "Bearer $first"])->assertUnauthorized();
        $this->getJson('/api/state', ['Authorization' => "Bearer $second"])->assertOk()->assertJsonPath('state.profile.crystals', 10);
    }

    public function test_state_needs_a_token(): void
    {
        $this->getJson('/api/state')->assertUnauthorized();
        $this->putJson('/api/state', ['baseRev' => 0, 'state' => $this->state()])->assertUnauthorized();
    }

    public function test_save_and_read_back_keeps_empty_objects(): void
    {
        $auth = ['Authorization' => 'Bearer '.$this->register(self::DEVICE_A)];

        $this->putJson('/api/state', ['baseRev' => 0, 'state' => $this->state(33)], $auth)->assertOk()->assertJson(['rev' => 1]);

        $res = $this->getJson('/api/state', $auth)->assertOk();
        $this->assertStringContainsString('"progress":{}', $res->getContent());
        $this->assertSame(33, Player::sole()->crystals);
        // A device that already has this rev gets no state back.
        $this->getJson('/api/state?rev=1', $auth)->assertOk()->assertJsonMissingPath('state');
    }

    public function test_save_on_an_old_rev_is_a_conflict_with_the_current_state(): void
    {
        $auth = ['Authorization' => 'Bearer '.$this->register(self::DEVICE_A, $this->state(50))];

        $this->putJson('/api/state', ['baseRev' => 0, 'state' => $this->state(5)], $auth)
            ->assertStatus(409)
            ->assertJson(['rev' => 1])
            ->assertJsonPath('state.profile.crystals', 50);
        $this->assertSame(50, Player::sole()->crystals);
    }

    public function test_bad_bodies_are_rejected(): void
    {
        $auth = ['Authorization' => 'Bearer '.$this->register(self::DEVICE_A)];

        $this->postJson('/api/register', ['deviceId' => 'short'])->assertStatus(422);
        $this->putJson('/api/state', ['baseRev' => 0, 'state' => ['schema' => 3]], $auth)->assertStatus(422);
        $this->putJson('/api/state', ['baseRev' => 0], $auth)->assertStatus(422);
    }

    public function test_login_moves_a_second_device_onto_the_account(): void
    {
        $this->register(self::DEVICE_A, $this->state(500));
        $account = Player::sole();
        $account->update(['login' => 'Drache-Leo', 'password' => 'feuer123']);
        $this->register(self::DEVICE_B, $this->state(0));
        $this->assertSame(2, Player::count());

        $res = $this->postJson('/api/login', ['deviceId' => self::DEVICE_B, 'login' => ' DRACHE-leo ', 'password' => 'feuer123']);

        $res->assertOk()->assertJson(['hasLogin' => true])->assertJsonPath('state.profile.crystals', 500);
        // The record the second device made for itself is gone; both devices share one player.
        $this->assertSame(1, Player::count());
        $this->assertSame(2, $account->devices()->count());
        $this->getJson('/api/state', ['Authorization' => 'Bearer '.$res->json('token')])->assertOk();
    }

    public function test_login_fails_without_the_right_password_and_never_without_one_set(): void
    {
        $this->register(self::DEVICE_A);
        $player = Player::sole();

        $this->postJson('/api/login', ['deviceId' => self::DEVICE_B, 'login' => '', 'password' => ''])->assertUnauthorized();
        $player->update(['login' => 'leo']);
        $this->postJson('/api/login', ['deviceId' => self::DEVICE_B, 'login' => 'leo', 'password' => ''])->assertUnauthorized();
        $player->update(['password' => 'feuer123']);
        $this->postJson('/api/login', ['deviceId' => self::DEVICE_B, 'login' => 'leo', 'password' => 'falsch'])->assertUnauthorized();
        $this->assertSame(1, Device::count());
    }

    public function test_login_is_throttled_after_repeated_misses(): void
    {
        $this->register(self::DEVICE_A);
        Player::sole()->update(['login' => 'leo', 'password' => 'feuer123']);

        foreach (range(1, 8) as $_) {
            $this->postJson('/api/login', ['deviceId' => self::DEVICE_B, 'login' => 'leo', 'password' => 'falsch'])->assertUnauthorized();
        }
        $this->postJson('/api/login', ['deviceId' => self::DEVICE_B, 'login' => 'leo', 'password' => 'feuer123'])->assertStatus(429);
    }

    public function test_cors_allows_only_the_configured_game_origin(): void
    {
        config(['cors.allowed_origins' => ['https://game.test', 'http://localhost:5173']]);

        $this->withHeaders(['Origin' => 'https://game.test', 'Access-Control-Request-Method' => 'PUT'])
            ->options('/api/state')
            ->assertHeader('Access-Control-Allow-Origin', 'https://game.test');
        $this->withHeaders(['Origin' => 'https://evil.test', 'Access-Control-Request-Method' => 'PUT'])
            ->options('/api/state')
            ->assertHeaderMissing('Access-Control-Allow-Origin');
    }

    public function test_panel_is_for_admins_only_and_shows_players(): void
    {
        $this->register(self::DEVICE_A, $this->state(240, [['id' => 'd1', 'kind' => 'aqua', 'name' => 'Funki', 'stage' => 'young']]));
        $player = Player::sole();

        $this->get('/admin/players')->assertRedirect('/admin/login');

        $this->actingAs(User::factory()->create());
        $this->get('/admin/players')->assertOk()->assertSee('Leo')->assertSee('no login yet');
        $this->get("/admin/players/{$player->id}/edit")->assertOk()->assertSee('Funki (aqua, young)')->assertSee('aaaaaaaa');
    }
}
