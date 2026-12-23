FUNCTION rotate_entity(rotate_angle,rotate_speed);

DEFINE nullframe,-2;
DEFINE blend,-1;
DEFINE stand,0;
DEFINE walk,1;
DEFINE shoot,2;
DEFINE hit,3;
DEFINE shootend,4;

DEFINE move_x,skill22;
DEFINE move_y,skill23;
DEFINE move_z,skill24;
DEFINE force_x,skill25;
DEFINE force_y,skill26;
DEFINE force_z,skill27;
DEFINE velocity_x,skill28;
DEFINE velocity_y,skill29;
DEFINE velocity_z,skill30;
DEFINE animate,SKILL31;
DEFINE animate2,SKILL32;
DEFINE animblend,SKILL33;
DEFINE currentframe,SKILL34;
DEFINE blendframe,SKILL35;
DEFINE z_offset,SKILL50;
DEFINE jumping_mode,SKILL51;
DEFINE gravity,SKILL52;
DEFINE movement_mode,SKILL53;
DEFINE moving,SKILL54;

DEFINE hit_by_player,SKILL55;
DEFINE hit_by_sword, SKILL57;

DEFINE use_mallet, SKILL58;
DEFINE use_gun, SKILL59;
DEFINE entity_type,SKILL60;
DEFINE sub_type, skill61;

DEFINE noMove, SKILL70;
DEFINE isSucked, SKILL71;
define chick_contact_flag, skill72;
define chick_destroyed, skill73;
define chick_counter, skill74;


define WEAPON_POWER, skill90;
define SPEEDUP, skill91;
define INVINCIBLE, skill92;
define DP, skill93;
define MY_POWER, skill94;

DEFINE shootRange, SKILL96;

entity* player;

var camera_move_to[3];
var camera_distance = 400;
var camera_pan;
var camera_tilt;

var space_press = 0;
var mouse_left_press = 0;
var mouse_right_press = 0;

var player_lock_on = 0;

var suckedSound;
var suckedSoundHandle;

var temp2[6];
var walk_percent;

//for shooting chicken
var xdist;
var ydist;

var vecFrom[3];
var vecTo[3];

var hasShot;
var shootTraceResult;

var playVacuum;

function resetPowerUp(){
	you.SPEEDUP = 1;
	you.WEAPON_POWER = 3;
	you.DP = 1;
	you.MY_POWER = 0;
	you.transparent = off;
	you.light = off;
	fog_color = 0;
}
//CDDDDDDDDDDDDDDDDDDDdd
function trigger_event 
{
	if (EVENT_TYPE == event_trigger)
	{
		//IF IN CONTACT IS CRATE
		if(me.entity_type == 5){
			//IF POWER UP IS SPEED_UP
			if(me.sub_type == 1 && me.skill63 == 0){
				//YOUR CODE HERE
				resetPowerUp();
				you.MY_POWER = 1;
				showSpd();
				you.SPEEDUP = 2;
				me.skill63 = 1;
				//make power gone
				me.skill62 = 0;
				showPwrUpText();
				wait(-10);
				if(you.MY_POWER == 1){
					resetPowerUp();
					showNone();
				}
			}
			//IF POWER UP IS INVINCIBLE
			if(me.sub_type == 3 && me.skill63 == 0){
				//YOUR CODE HERE
				resetPowerUp();
				you.MY_POWER = 3;
				showInvin();
				player.light = on;
				player.blue = 191;
				player.RED = 191;
				player.green = 191;
				//
				me.skill63 = 1;
				//make power gone
				me.skill62 = 0;
				showPwrUpText();
				wait(-10);
				if(you.MY_POWER == 3){
					resetPowerUp();
					showNone();
				}

			}
			//IF POWER UP IS INVISIBLE
			if(me.sub_type == 2 && me.skill63 == 0){
				//YOUR CODE HERE
				resetPowerUp();
				you.MY_POWER = 2;
				showInvis();
				
				fog_color = 1;
				//clip_range = 1000;
				//camera.fog_start = 0.1 * clip_range; // fog at 10% of clip_range
				//camera.fog_end = 0.9 * clip_range; // fog till 90% of clip_range
				camera.fog_start = 100;
				camera.fog_end = 900;
				//
				me.skill63 = 1;
				//make power gone
				me.skill62 = 0;
				showPwrUpText();
				wait(-10);
				if(you.MY_POWER == 2){					
					resetPowerUp();
					showNone();
				}

			}
			//IF POWER UP IS DOUBLE_POINT
			if(me.sub_type == 4 && me.skill63 == 0){
				resetPowerUp();
				you.MY_POWER = 4;
				showDbl();
				//YOUR CODE HERE
				you.DP = 2;
				//
				me.skill63 = 1;
				//make power gone
				me.skill62 = 0;
				showPwrUpText();
				wait(-10);
				if(you.MY_POWER == 4){					
					resetPowerUp();
					showNone();
				}
			}
			//IF POWER UP IS MINE
			if(me.sub_type == 5 && me.skill63 == 0){
				resetPowerUp();
				you.MY_POWER = 5;
				showWpnUp();
				you.WEAPON_POWER = 1;
				player.blue = 0;
				player.RED = 255;
				player.green = 255;
				you.light = on;
				me.skill63 = 1;
				//make power gone
				me.skill62 = 0;
				showPwrUpText();
				wait(-10);
				if(you.MY_POWER == 5){
					resetPowerUp();
					showNone();
				}
			}
			
		}
		
	}
}

ACTION Chicken_Out{
	
	///////////////////////////
	// Me/My = Chicken
	// you   = Player
	///////////////////////////
	
	hasShot = 1;
	my.shootRange = 0;
	TOTAL_CHIX -= 1;
	
	my.scale_x = 0.8;
	my.scale_y = 0.8;
	my.scale_z = 0.8;	
	
	my.shadow = on;
	my.passable = off;
	proc_late();
	
	//	xdist = fcos(player.pan,5);
	//	ydist = fsin(player.pan,5);
	
	//	while(my.shootRange < 50)
	while(1)
	{
		my.shootRange += 1;
		
		chicken_rotation();
		
		c_move(my, nullvector, vector(xdist,ydist,0), use_aabb);
		
		if(my.shootRange > 1)
		{
			trace_mode = ignore_me+use_box;
			shootTraceResult = trace(vector(my.x,my.y,my.z),vector(my.x+xdist,my.y+ydist,my.z));
			
			if(shootTraceResult != 0)
			{
				if(you != null)
				{
					if(you.entity_type == 10)
					{
						// Chicken has hit blackfox, do code here
						
						you.SKILL50 = 1;
						Blackfox_pts -= 30;
						if(Blackfox_pts < 0){
							blackfox_pts = 0;
						}
					}
					if(you.entity_type == 7){
						you.SKILL50 = 1;
					}
				}
				break;
			}
		}
		wait(1);
	}
	
	CreateExplosion();
	ent_remove(my);
	hasShot = 0;

	
}

ACTION player_action {
	my.entity_type = 1;
	player = my;	

	my.scale_x = 1.2;
	my.scale_y = 1.2;
	my.scale_z = 1.2;
	
	my.gravity = 6;
	my.z_offset = 36;
	my.shadow = on;
	my.PASSABLE = off;
	
	//Variable for POWER UP
	my.SPEEDUP = 1;
	my.WEAPON_POWER = 3;
	my.DP = 1;
	my.MY_POWER = 0;
	
	//CD
	my.trigger_range = 10;
	my.ENABLE_trigger = ON;
	my.EVENT = trigger_event;
	//cD
	
	// default use mallet 1st
	my.use_mallet = 1;
	my.use_gun = 0;
	
	my.skill1 = my.x;
	my.skill2 = my.y;
	my.skill3 = my.z;
	wait(1);

	my.animblend = stand;
	my.movement_mode = 0;
	
	WHILE (1) { //the main loop
	
		if(player.SPEEDUP == 1)
		{
			handle_gravity();
		}
		if(player.SPEEDUP == 2)
		{
			handle_fast_gravity();
		}
		handle_movement();
		handle_camera();
		handle_animation(1);
		handle_radar();
		
		wait(1);
	}
}

FUNCTION handle_radar(){
	if (vec_dist(my.x,my.skill1)>64){
		vec_set(t_v,my.skill1);
		vec_sub(t_v,my.x);
		vec_to_angle(my.pan,t_v);
	}
	else{
		my.skill1 = my.x;
		my.skill2 = my.y;
		my.skill3 = my.z;
	}
	
	if (vec_dist(my.x,camera.x)<radar.size_x*radar_s/2){
		draw_self();
	} 
}

FUNCTION handle_camera() {
	if(mouse_mode < 2){
		camera.pan -= mouse_force.x * 18 * time;
		camera.tilt += mouse_force.y * 8 * time;
	}
	
	//camera.tilt = clamp(camera.tilt,-30,10);
	camera.tilt = clamp(camera.tilt,-30,-10);
	temp = fcos(camera.tilt,-camera_distance);
	vec_set(camera.x,vector(my.x + fcos(camera.pan,temp),my.y + fsin(camera.pan,temp),my.z + 40 + fsin(camera.tilt,-camera_distance)));

	vec_diff(temp.x,camera.x,my.x); //find the vector from the player to the camera
	vec_normalize(temp.x,16); //get the magnitude of it's vector to 16 quants and store it in temp
	vec_add(temp.x,camera.x); //add the vector (from player to camera) of a magnitude of 16 quants and add it to the camera's position.

	trace_mode = ignore_me+ignore_passable+ignore_models;
	result = trace(my.x,temp.x); //trace from the player to 16 quants behind the camera.
	IF (result > 0) {
		vec_diff(temp.x,my.x,target.x); //find the vector from the point the trace hit to the player
		vec_normalize(temp.x,16); //get the magnitude of this vector to 16 quants and store in temp
		vec_set(camera.x,target.x); //place the camera at the trace hit point
		vec_add(camera.x,temp.x); //move the camera away from the wall by the vector temp, 16 quants towards the player
		
	}
}

FUNCTION handle_sword_collision {
	you = null;
	vec_for_vertex(temp.x,player,530); //sword base
	vec_for_vertex(temp2.x,player,6788); //sword tip
	trace_mode = ignore_me+ignore_passable+use_box;
	result = trace(temp.x,temp2.x);
	
	IF (you != null) {
		IF (you.entity_type == 3 && you.hit_by_sword == 0)
		{
			you.hit_by_sword = 1;
		}
	}
}

FUNCTION handle_movement() {
	temp.x = -1000;
	temp.y = 0; // reset movement speed
	my.moving = 0;
	IF (key_w == 1 && key_s == 0 && key_a == 0 && key_d == 0) { temp.x = camera.pan;}
	IF (key_s == 1 && key_w == 0 && key_a == 0 && key_d == 0) { temp.x = camera.pan + 180; }
	IF (key_a == 1 && key_s == 0 && key_w == 0 && key_d == 0) { temp.x = camera.pan + 90; }
	IF (key_d == 1 && key_s == 0 && key_a == 0 && key_w == 0) { temp.x = camera.pan - 90; }
	IF (key_w == 1 && key_a == 1 && key_d == 0 && key_s == 0) { temp.x = camera.pan + 45; }
	IF (key_w == 1 && key_d == 1 && key_a == 0 && key_s == 0) { temp.x = camera.pan - 45; }
	IF (key_s == 1 && key_a == 1 && key_d == 0 && key_w == 0) { temp.x = camera.pan + 135; }
	IF (key_s == 1 && key_d == 1 && key_a == 0 && key_w == 0) { temp.x = camera.pan - 135; }
	
	IF (key_1 == 1){
		select_gun();	
		my.use_mallet = 0;
		my.use_gun = 1;
		
	}
	IF (key_2 == 1){
		select_mallet();
		my.use_gun = 0;
		my.use_mallet = 1;
	}
	
	
	IF (temp.x != -1000) {
		my.moving = 1;
		IF (key_shift == 1) { 
			temp.y = 30 * time; 
		} 
		ELSE { 
			temp.y = 10 * time; 
		} // speed of player
	}

	IF (my.movement_mode == 0) {
		my.move_x = fcos(temp.x,temp.y);
		my.move_y = fsin(temp.x,temp.y);
	}
	
	IF (my.movement_mode == 1) {
		temp.y = fsin((my.animate * 1.2) + 35,10 * time);
		my.move_x = fcos(my.pan,temp.y);
		my.move_y = fsin(my.pan,temp.y);
		temp.y = 0;
		
		IF (temp.x != -1000) { //if we need to rotate whilst attacking (the player is pressing keys to rotate)
			temp.y = 1;
		}
	}
	IF (my.movement_mode == 2) {
		temp.y = fsin((my.animate * 1.2) + 35,15 * time);
		//		my.move_x = fcos(my.pan,temp.y);
		//		my.move_y = fsin(my.pan,temp.y);
		temp.y = 0;
		
		IF (temp.x != -1000) { //if we need to rotate whilst attacking (the player is pressing keys to rotate)
			temp.y = 1;
		}
	}

	c_move(my,nullvector,vector(my.move_x*my.SPEEDUP, my.move_y*my.SPEEDUP, my.move_z*my.SPEEDUP),use_aabb | glide | activate_trigger);
	
	// for gravity
	result = trace(vector(my.x,my.y,my.z - my.z_offset),vector(my.x,my.y,my.z - 1000));
	IF (result < 0) { 
		my.z -= result; 
		my.velocity_z = 0; 
	}
	
	// to rotate entity while in different direction
	IF (temp.y > 0) { 
		rotate_entity(temp.x,20); 
	}
	
	IF (my.movement_mode == 0) { //not attacking
		my.gravity = 6;
		
		IF (my.move_x != 0 || my.move_y != 0) { //if we are moving
			IF (my.animblend == stand) { //if our current animation is stand
				my.blendframe = walk; 
			}			
		} 
		ELSE { // if not moving
			IF (my.animblend > stand) { 
				my.blendframe = stand;
			}
		}
		
		IF (mouse_left == 0 && mouse_left_press == 1) { 
			my.frame = 0;
			mouse_left_press = 0; 
		}
		
		//use for sword only can attack
		IF (mouse_left == 1 && mouse_left_press == 0 && my.animblend >= stand && my.use_mallet== 1) {
			mouse_left_press = 1;
			my.blendframe = hit;
			my.movement_mode = 1;
			playMalletSound();
		}
		
		IF (mouse_left == 1 && my.use_gun == 1 ){
			mouse_left_press = 1;
			my.frame = 65;
			
			IF(playVacuum == 0)
			{
				playVacuum = 1;
				vacuumSound();
			}
			
			//my.blendframe = shoot;
			
			
			c_scan(player.x,player.pan,vector(60,180,350),scan_ents | scan_limit | ignore_me);
			
			if(you != null){
				if(you.chick_destroyed == 0 && you.skill50 == 1){
					//c_move(you, nullvector, vector(-(you.x - my.x)/2*(time),-(you.y - my.y)/2*(time),-(you.z - my.z)/2*(time)), use_box | glide);
					c_move(you, nullvector, vector(-(you.x - my.x)/my.WEAPON_POWER*(time),-(you.y - my.y)/my.WEAPON_POWER*time,-(you.z - my.Z)/my.WEAPON_POWER*(time)), use_aabb | glide);
					my.isSucked = 1;
				}
				if(you.chick_destroyed == 1){
					if(you.sub_type == 4){
						playBoobySound();
					}
					else{
						playSuckedSound();
					}
					my.isSucked = 0;
					//Updating of score
					if(you.sub_type == 1){
						GOLD_CHIX += 1;	
						TOTAL_CHIX += (10*PLAYER.DP);
					}
					if(you.sub_type == 2){
						WHITE_CHIX += 1;
						TOTAL_CHIX += (1*PLAYER.DP);
					}
					if(you.sub_type == 3){
						RED_CHIX += 1;	
						TOTAL_CHIX += (3*PLAYER.DP);
					}
					if(you.sub_type == 4 && PLAYER.MY_POWER != 3){
						BLACK_CHIX += 1;
						TOTAL_CHIX -= 10;
						
					}
					ent_remove(you);
				}
			}
			//my.movement_mode = 2;
			

			
		}
		
		
		IF (mouse_right == 0 && mouse_right_press == 1) { 
			my.frame = 0;
			mouse_right_press = 0; 
		}
		
		// Right click is pressed
		IF (mouse_right == 1 && mouse_right_press == 0 && my.animblend >= stand && my.use_gun == 1) 
		{
			my.frame = 65;
			if(hasShot == 0 && TOTAL_CHIX > 0)
			{
				xdist = fcos(player.pan,50);
				ydist = fsin(player.pan,50);
				
				ent_create("white_chix.MDL", player.x, Chicken_Out);
			}
			
			mouse_right_press = 1;
		}
	}
	
}

FUNCTION handle_gravity(){
	trace_mode = ignore_me+ignore_passable+use_aabb;
	result = trace(vector(my.x,my.y,my.z - my.z_offset),vector(my.x,my.y,my.z - 1000));
	
	IF (result < 12) {
		my.force_z = -1 * result;
	} 
	ELSE {
		my.force_z -= 6 * time;
		my.force_z = max(-30,my.force_z);
	}
	
	my.velocity_z += (time * my.force_z) - (min(time*0.7,1) * my.velocity_z);
	my.move_z = (my.velocity_z+10) * time;
}

FUNCTION rotate_entity(rotate_angle,rotate_speed) {
	IF (my.pan == rotate_angle) { return; }
	result = ang(rotate_angle - my.pan);
	IF (result > 0) { my.pan += rotate_speed * time; }
	IF (result < 0) { my.pan -= rotate_speed * time; }
	IF (ang(rotate_angle - my.pan) < 0 && result > 0) { my.pan = rotate_angle; }
	IF (ang(rotate_angle - my.pan) > 0 && result < 0) { my.pan = rotate_angle; }
}

FUNCTION handle_animation(animation_speed) {
	IF (animation_speed <= 0) { animation_speed = 1; }
	IF (my.animblend != blend && my.blendframe != nullframe) { my.animate2 = 0; my.animblend = blend; }
	IF (my.animblend == blend) {
		IF (my.currentframe == walk) { ent_animate(my,"walk",my.animate,anm_cycle); }
		IF (my.currentframe == shoot) { ent_animate(my,"shoot",my.animate,0); }
		IF (my.currentframe == hit) { ent_animate(my,"hit",my.animate,0); }
		IF (my.currentframe == shootend) { ent_animate(my,"shootend",my.animate,0); }
		
		IF (my.blendframe == walk) { ent_blend("walk",0,my.animate2); }
		IF (my.blendframe == shoot) { ent_blend("shoot",0,my.animate2); }
		IF (my.blendframe == shootend) { ent_blend("shootend",0,my.animate2); }
		IF (my.blendframe == hit) { ent_blend("hit",0,my.animate2); }
		IF (my.blendframe == stand) { wait(1); }
		
		my.animate2 += 45 * time;
		IF (my.animate2 >= 100) {
			my.animate = 0;
			my.animblend = my.blendframe;
			my.blendframe = nullframe;
		}
	}
	IF (my.animblend == shoot) {
		
		ent_animate(my,"shoot",my.animate,0);
		my.animate += 5* animation_speed * time;
		my.animate %=100;
		my.currentframe = shoot;
		
	}
	IF (my.animblend == shootend) {
		ent_animate(my,"shootend",my.animate,0);
		my.animate += 5 * animation_speed * time;
		my.animate %= 100;
		my.currentframe = shootend;
	}

	IF (my.animblend == walk) {
		ent_animate(my,"walk",my.animate,anm_cycle);
		my.animate += 10 * animation_speed * time;
		my.animate %= 100;
		my.currentframe = walk;
	}

	IF (my.animblend == hit) { 
		handle_sword_collision(); 
	}

	if (my.animblend == stand){
		my.currentframe = stand;
	}

	IF (my.animblend == hit) {
		ent_animate(my,"hit",my.animate,0);
		my.animate += 5 * animation_speed * time;
		my.currentframe = hit;
		IF (my.animate >= 45) {
			my.movement_mode = 0;
			ent_animate(my,"hit",100,0);
			my.animate = 45;
			my.blendframe = stand;
			
			IF (my.move_x != 0 || my.move_y != 0) {
				my.blendframe = walk;
			}
		}
	}

	IF (my.animblend == shoot) {
		ent_animate(my,"shoot",temp.y,0);
		
		my.animate += 5 * animation_speed * time;
		my.currentframe = shoot;
		IF (my.animate >= 100) {
			my.movement_mode = 0;
			//ent_animate(my,"shoot",100,0);
			my.animate = 100;
			//my.blendframe = shoot;
			//my.frame = 65;
			IF (my.move_x != 0 || my.move_y != 0) {
				my.blendframe = walk;
			}
			
		}

		if(mouse_left_press == 0 && mouse_left == 0 && my.use_gun == 1){
			my.blendframe = shootend;
		}
	}
	IF (my.animblend == shootend) {
		ent_animate(my,"shootend",my.animate,0);
		my.animate += 5 * animation_speed * time;
		my.currentframe = shoot;
		IF (my.animate >= 100) {
			my.movement_mode = 0;
			ent_animate(my,"shootend",100,0);
			my.animate = 100;
			my.blendframe = stand;
			
			IF (my.move_x != 0 || my.move_y != 0) {
				my.blendframe = walk;
			}
		}
	}


}

FUNCTION sucking_trigger{	
	if (EVENT_TYPE == event_trigger)
	{		
		if(you.isSucked == 1 && me.chick_contact_flag == 0 && you.entity_type == 1){
			
			//prevent chicken from looping in again
			me.chick_contact_flag = 1;
			//indicate that chicken is being destroyed
			me.chick_destroyed = 1;
		}
	}
}

FUNCTION playSuckedSound(){
	suckedSound = snd_create("chickensucked.wav");
	suckedSoundHandle = snd_play(suckedSound,100,0);
}

var malletSound;
var malletSoundHandle;

FUNCTION playMalletSound(){
	malletSound = snd_create("mallet1.wav");
	malletSoundHandle = snd_play(malletSound,100,0);
}

//PANEL myinfo{
	//	pos_x = 40;
	//	pos_y = 40;
	//	layer = 0;
	//	digits (500, 50, "my_x = %0f", *,1,player.x);
	//	digits (500, 60, "my_y = %0f", *,1,player.y);
	//	digits (500, 70, "my_z = %0f", *,1,player.z);
	//	digits (500, 80, "my_pan = %0f", *,1,player.pan);
	//	
	//	flags = visible;
//}

var vacuum;
var vacuum_Handle;

function vacuumSound()
{

	vacuum = snd_create("vacuum.wav");
	vacuum_Handle = snd_play(vacuum,100,0);
	while (snd_playing(vacuum_Handle)) { wait(1); }	
	playVacuum = 0;

}

FUNCTION handle_fast_gravity()
{
	trace_mode = IGNORE_SPRITES + IGNORE_PASSENTS + IGNORE_MODELS + USE_BOX + ACTIVATE_SONAR;
	vec_set(vecFrom,my.x);
	vec_set(vecTo,my.x);
	vecTo.z -=4000;
	RESULT = TRACE(vecFrom,vecTo);
	my.z = TARGET.Z + ((my.MAX_Z - my.MIN_Z)/2);
}