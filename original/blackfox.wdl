
var rotate_percentage;
var blackfox_disappear;
var fox_dizzy;

ACTION create_blackfox()
{
	DEFINE hit_by_chicken, SKILL50;
	
	my.entity_type = 10;
	my.scale_x = 1.2;
	my.scale_y = 1.2;
	my.scale_z = 1.2;
	my.hit_by_chicken = 0;
	
	my.transparent = ON;
	my.alpha = 100;
	
	randomize();
	randomDrop();
	
	while(1)
	{
		if(me.hit_by_chicken == 1)
		{
			
			rotate_blackfox();
		}
		if(blackfox_valid == 1)
		{
			//handle_fox_radar();
			animate_blackfox();	
		}
		
		wait(1);
	}
}
function rotate_blackfox(){
	rotation_percentage += 1;
	rotation_percentage %= 360;
	c_rotate(my, vector(rotation_percentage*time,0,0), IGNORE_YOU);

	if (my.alpha > 0)
	{
		my.alpha -= 5*time;
		wait(1);
	}	
	if(my.alpha <= 0)
	{
		blackfox_valid = 0;
		blackfox_disappear = 1;
		
		fox_disappear_smoke();
		blackfoxIsHit();
		
		blackfox_disappear = 0;
		my.hit_by_chicken = 0;
		
		wait(-5);
		randomDrop();
		playBlackfoxComingOut();
		my.alpha = 100;

	}
}

Function randomDrop(){
	my.x = int(random(1800)-900);
	my.y = int(random(1800)-900);
	
	trace_mode = ignore_me+use_box+ignore_models;
	result = trace(vector(my.x,my.y,my.z+700),vector(my.x,my.y,my.z-1000));	
	//set default height
	my.skill99 = result;
	
	trace_mode = ignore_me+use_box;
	result = trace(vector(my.x,my.y,my.z+700),vector(my.x,my.y,my.z-1000));
	
	if(my.skill99 == result){
		my.z = my.z + 700 - result;
	}
	
	blackfox_valid = 1;
}

function fox_disappear_smoke() {
	While (blackfox_disappear == 1) {
		temp.x=my.x;
		temp.y=my.y;
		temp.z=my.z;
		effect(smoke_effect,20*time,temp,temp);
		Wait (1);
	}
}

FUNCTION handle_fox_radar(){
	if (vec_dist(my.x,camera.x)<radar.size_x*radar_s/2){
		draw_blackfox();
	} 
}

FUNCTION animate_blackfox(){
	ent_animate(my, "hit", fox_dizzy, anm_cycle);
	fox_dizzy += 8 * time;
}


var fox_howling;
var fox_howling_Handle;
function playBlackfoxComingOut()
{

	fox_howling = snd_create("fox_howling.wav");
	fox_howling_Handle = snd_play(fox_howling,100,0);

}

var fox_ohno;
var fox_ohno_Handle;
function blackfoxIsHit()
{

	fox_ohno = snd_create("oh_no.wav");
	fox_ohno_Handle = snd_play(fox_ohno,100,0);

}