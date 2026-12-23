ACTION Chicken_Crate{

	//Height of the floor
	define speed = 10;
	define default_alpha, skill30;
	define counter, skill20;
	define chicken_count,skill2;
	define entity_type, skill60;
	define sub_type, skill61;
	define terrain_z, skill10;
	define result2, skill11;
	
	define chick_type, skill65;
	
	my.entity_type = 3;
	my.sub_type = 1;
	my.passable = OFF;
	my.transparent = ON;
	my.alpha = 0;

	///////////////////////////////////////////////////////////////////////////
	//c_trace (vector(my.x,my.y,my.z),vector(my.x,my.y,-200), ignore_me | use_box | ignore_maps);
	
	trace_mode = ignore_me+use_box+ignore_models;
	result = trace(vector(my.x,my.y,my.z),vector(my.x,my.y,my.z-500));	
	//set default height
	my.terrain_z = result;
	
	trace_mode = ignore_me+use_box;
	result = trace(vector(my.x,my.y,my.z),vector(my.x,my.y,my.z-500));		
	
//if(trace_hit == 0){//if(you.entity_type != 2){}//}	
	if(my.terrain_z == result){
		my.terrain_z = my.z - result;
		my.z = my.terrain_z;
		crate_appear();
		CCRATE = CCRATE + 1;
		check_hit();
	}
	//if dectected something, delete it
	ELSE{ENT_REMOVE(ME);}
	///////////////////////////////////////////////////////////////////////////
}

ACTION Power_Crate{

	//Height of the floor
	define speed = 10;
	define default_alpha, skill30;
	define counter, skill20;
	define chicken_count,skill2;
	define entity_type, skill60;
	define sub_type, skill61;
	define power_type, skill62;
	define terrain_z, skill10;
	define result2, skill11;
	
	my.entity_type = 3;
	my.sub_type = 2;
	my.passable = OFF;
	my.transparent = ON;
	my.alpha = 0;

	///////////////////////////////////////////////////////////////////////////
	//c_trace (vector(my.x,my.y,my.z),vector(my.x,my.y,-200), ignore_me | use_box | ignore_maps);
	
	trace_mode = ignore_me+use_box+ignore_models;
	result = trace(vector(my.x,my.y,my.z),vector(my.x,my.y,my.z-500));	
	//set default height
	my.terrain_z = result;
	
	trace_mode = ignore_me+use_box;
	result = trace(vector(my.x,my.y,my.z),vector(my.x,my.y,my.z-500));		
	
//if(trace_hit == 0){//if(you.entity_type != 2){}//}	
	if(my.terrain_z == result){
		my.terrain_z = my.z - result;
		my.z = my.terrain_z;
		crate_appear();
		//Set PCRATE + 1;
		PCRATE = PCRATE + 1;
		check_hit();
	}
	//if dectected something, delete it
	ELSE{ENT_REMOVE(ME);}
	///////////////////////////////////////////////////////////////////////////
}

ACTION Booby_Crate{

	//Height of the floor
	define speed = 10;
	define default_alpha, skill30;
	define counter, skill20;
	define chicken_count,skill2;
	define entity_type, skill60;
	define sub_type, skill61;
	define power_type, skill62;
	define terrain_z, skill10;
	define result2, skill11;
	
	my.entity_type = 3;
	my.sub_type = 3;
	my.passable = OFF;
	my.transparent = ON;
	my.alpha = 0;

	///////////////////////////////////////////////////////////////////////////
	//c_trace (vector(my.x,my.y,my.z),vector(my.x,my.y,-200), ignore_me | use_box | ignore_maps);
	
	trace_mode = ignore_me+use_box+ignore_models;
	result = trace(vector(my.x,my.y,my.z),vector(my.x,my.y,my.z-500));	
	//set default height
	my.terrain_z = result;
	
	trace_mode = ignore_me+use_box;
	result = trace(vector(my.x,my.y,my.z),vector(my.x,my.y,my.z-500));		
	
//if(trace_hit == 0){//if(you.entity_type != 2){}//}	
	if(my.terrain_z == result){
		my.terrain_z = my.z - result;
		my.z = my.terrain_z;
		crate_appear();
		//Set PCRATE + 1;
		BCRATE = BCRATE + 1;
		check_hit();
	}
	//if dectected something, delete it
	ELSE{ENT_REMOVE(ME);}
	///////////////////////////////////////////////////////////////////////////
}

function vec_randomize2(&vec){
	vec[0] = int(random(20)-10);
	vec[1] = int(random(20)-10);
	vec[2] = 16;
}

function CreateChicken(){

	//while(my.z != floor_z-1){wait(1);}
	//randomize();
	var i = 0;
	my.chicken_count = int(random(4)) + 1 ; 

	while(my.chicken_count > i){
		my.chick_type = int(random(10));
		vec_randomize2(temp);
		
		if(my.chick_type == 0){
			you = ent_create("black_chix.MDL", Vector(my.x, my.y, 0), Chicken_Fly);
			you.sub_type = 4;
		}
		
		if(my.chick_type == 1 || my.chick_type == 9){
			you = ent_create("golden_chix.MDL", Vector(my.x, my.y, 0), Chicken_Fly);
			you.sub_type = 1;
		}
		
		if(my.chick_type == 2 || my.chick_type == 3 || my.chick_type == 4){
			you = ent_create("red_chix.MDL", Vector(my.x, my.y, 0), Chicken_Fly);
			you.sub_type = 3;
		}
		
		if(my.chick_type == 5 || my.chick_type == 6 ||my.chick_type == 7 ||my.chick_type == 8){
			you = ent_create("white_chix.MDL", Vector(my.x, my.y, 0), Chicken_Fly);
			you.sub_type = 2;
		}
		
		i += 1;
		wait(1);
	}
}

function CreatePower(){
	
	my.power_type = int(random(5));
	
	if(my.power_type == 0){
		you = ent_create("green_orb.mdl", my.x, Power_Speed_Up);
	}
	if(my.power_type == 1){
		you = ent_create("red_orb.mdl", my.x, Power_Invincible);
	}
	if(my.power_type == 2){
		you = ent_create("yellow_orb.mdl", my.x, Power_Invisible);
	}
	if(my.power_type == 3){
		you = ent_create("blue_orb.mdl", my.x, Power_Double_Point);
	}
	if(my.power_type == 4){
		you = ent_create("white_orb.mdl", my.x, Power_Mine);
	}	
	
}

function crate_appear(){
	while (my.alpha <= 100){
		my.alpha += 20*time;
		wait(1);
	}
	my.transparent = OFF;
}

function crate_disappear(){
	my.transparent = ON;
	my.alpha = 100;
	
	while (my.alpha > 0){
		my.alpha -= 20*time;
		wait(1);
	}
	if(my.sub_type == 1){
		CCRATE = CCRATE - 1;
	}
	if(my.sub_type == 2){
		
	}
	if(my.sub_type == 3){
		BCRATE -= 1;
	}
	ent_remove(me);
}


//var xasdf;
//var yasdf;
//var asdfcounter;

FUNCTION check_hit(){
//	asdfcounter = 100;
	while(1)
	{
		IF (my.hit_by_sword == 1) {
			
			if(my.sub_type == 1){
				CreateChicken();
				CreateExplosion();				
			}
			
			if(my.sub_type == 2){
				CreatePower();
				playExplosionSound();				
			}
			
			if(my.sub_type == 3){
				CreateBoobyChicken();
				CreateBobby();
				if(PLAYER.MY_POWER != 3){
				BLACK_CHIX += 1;
				TOTAL_CHIX -= 10;
			}
				
//				xasdf = fcos(player.pan,2);
//				yasdf = fsin(player.pan,2);
//				
//				while(asdfcounter != 0){
//					c_move(player,vector(-xasdf, -yasdf, player.z), nullvector, use_aabb|glide);
//					asdfcounter -= 1;
//				}
				
			}
			crate_disappear();
			
			my.hit_by_sword == 0;
			break;
		}
		wait(1);
	}
}

//to let chicken fly out
action BoobyChicken{
	my.skill1 = my.z + 200;
	while(my.z < my.skill1){
		if(my.sub_type == 0){
			ent_move(nullvector, vector(1, 0, 5));
		}
		if(my.sub_type == 1){
			ent_move(nullvector, vector(-1, 0, 5));
		}
		if(my.sub_type == 2){
			ent_move(nullvector, vector(0, 1, 5));
		}
		if(my.sub_type == 3){
			ent_move(nullvector, vector(0, -1, 5));
		}
		wait(1);
	}
	ent_remove(me);
}

function CreateBoobyChicken(){
	you = ent_create("black_chix.MDL", Vector(my.x, my.y, my.z), BoobyChicken);
	you.passable = on;
	you.sub_type = 0;
	you = ent_create("black_chix.MDL", Vector(my.x, my.y, my.z), BoobyChicken);
	you.passable = on;
	you.sub_type = 1;
	you = ent_create("black_chix.MDL", Vector(my.x, my.y, my.z), BoobyChicken);
	you.passable = on;
	you.sub_type = 2;
	you = ent_create("black_chix.MDL", Vector(my.x, my.y, my.z), BoobyChicken);
	you.passable = on;
	you.sub_type = 3;
}




//////////////////////////////////////////////////////////////////////////
// Explosion Sprite and Sound handling
//////////////////////////////////////////////////////////////////////////

var explosionSound;
var explosionSoundHandle;

function playExplosionSound()
{
	explosionSound = snd_create("exp.wav");
	// play the sound
	explosionSoundHandle = snd_play(explosionSound,100,0);
	// wait until finished
	//while (snd_playing(explosionSoundHandle)) { wait(1); }
	// remove the sound
	//snd_remove(explosionSound);
}

var boobySound;
var boobySoundHandle;

function playBoobySound()
{
	boobySound = snd_create("boobytrap.wav");
	// play the sound
	boobySoundHandle = snd_play(boobySound,100,0);
	// wait until finished
	//while (snd_playing(explosionSoundHandle)) { wait(1); }
	// remove the sound
	//snd_remove(explosionSound);
}

// Normal Crates use smoke.tga
// Booby Traps use fire1.tga

bmap smoke_parmap=<smoke.tga>;
bmap fire_parmap=<fire1.tga>;

function smoke_effect();
function fire_effect();
function fire_property();

function smoke_effect() {
	my.x+=random (30*(sin(total_ticks*200) * cos(total_ticks*50)));

	my.y+=random (30*(sin(total_ticks*200) * sin(total_ticks*50)));

	my.size=15;
	my.vel_x=0;
	my.vel_y=0;
	my.vel_z=2+random(2);
	my.move=on;
	my.bmap=smoke_parmap;
	my.flare=on;
	my.bright=on;
	my.alpha=25;
	my.function=fire_property;
}

function fire_effect() {
	my.x+=random (30*(sin(total_ticks*200) * cos(total_ticks*50)));

	my.y+=random (30*(sin(total_ticks*200) * sin(total_ticks*50)));

	my.size=15;
	my.vel_x=0;
	my.vel_y=0;
	my.vel_z=2+random(2);
	my.move=on;
	my.bmap=fire_parmap;
	my.flare=on;
	my.bright=on;
	my.alpha=25;
	my.function=fire_property;
}

function fire_property() {
	my.alpha-=1*time;
	if (my.alpha<=0) {
		my.lifespan=0;
	}
}

function smoke() {
	While (1) {
		temp.x=my.x;
		temp.y=my.y;
		temp.z=my.z;
		effect(smoke_effect,20*time,temp,temp);
		Wait (1);
	}
}

function fire() {
	While (1) {
		temp.x=my.x;
		temp.y=my.y;
		temp.z=my.z;
		effect(fire_effect,20*time,temp,temp);
		Wait (1);
	}
}

FUNCTION CreateExplosion()
{
	smoke();
	playExplosionSound();
}

Function CreateBobby(){
	fire();
	playBoobySound();
}
