var rotate_percent;

ACTION Power_Speed_Up{
	define entity_type, skill60;
	define sub_type, skill61;
	define vaild, skill62;
	define handle_once, skill63;
	my.handle_once = 0;
	my.skill80 = 0;
	my.handle_once = 0;
	
	//assign speed up to entity_type 20
	my.entity_type = 5;
	my.sub_type = 1;
	//assign that speed up is still available
	my.vaild = 1;
	
	//enable CD	
	my.trigger_range = 10;
	my.ENABLE_trigger = ON;
	my.EVENT = trigger_event;
	//enable CD
	
	//Fade out the power up
	PowerUp_Appear();
	
	//Char will have to set vaild to 0 to take power
	while(my.vaild==1){
		power_glow();
		wait(1);
	}
	
	PowerUp_Disappear();	
}

ACTION Power_Invincible{
	define entity_type, skill60;
	define sub_type, skill61;
	define vaild, skill62;
	define handle_once, skill63;
	my.handle_once = 0;
	my.skill80 = 0;
	//assign speed up to entity_type 20
	my.entity_type = 5;
	my.sub_type = 3;
	//assign that speed up is still available
	my.vaild = 1;
	
	//enable CD	
	my.trigger_range = 10;
	my.ENABLE_trigger = ON;
	my.EVENT = trigger_event;
	//enable CD
	
	//Fade out the power up
	PowerUp_Appear();
	
	//Char will have to set vaild to 0 to take power
	while(my.vaild==1){
		power_glow();
		wait(1);
	}
	
	PowerUp_Disappear();	
}

ACTION Power_Invisible{
	define entity_type, skill60;
	define sub_type, skill61;
	define vaild, skill62;
	define handle_once, skill63;
	my.handle_once = 0;
	my.skill80 = 0;
	//assign speed up to entity_type 20
	my.entity_type = 5;
	my.sub_type = 2;
	//assign that speed up is still available
	my.vaild = 1;
	
	//enable CD	
	my.trigger_range = 10;
	my.ENABLE_trigger = ON;
	my.EVENT = trigger_event;
	//enable CD
	
	//Fade out the power up
	PowerUp_Appear();
	
	//Char will have to set vaild to 0 to take power
	while(my.vaild==1){
		power_glow();
		wait(1);
	}
	
	PowerUp_Disappear();	
}

ACTION Power_Double_Point{
	define entity_type, skill60;
	define sub_type, skill61;
	define vaild, skill62;
	define handle_once, skill63;
	my.handle_once = 0;
	my.skill80 = 0;
	//assign speed up to entity_type 20
	my.entity_type = 5;
	my.sub_type = 4;
	//assign that speed up is still available
	my.vaild = 1;
	
	
	//enable CD	
	my.trigger_range = 10;
	my.ENABLE_trigger = ON;
	my.EVENT = trigger_event;
	//enable CD
	
	//Fade out the power up
	PowerUp_Appear();
	
	//Char will have to set vaild to 0 to take power
	while(my.vaild==1){
		power_glow();
		wait(1);
	}
	
	PowerUp_Disappear();	
}

ACTION Power_Mine{
	define entity_type, skill60;
	define sub_type, skill61;
	define vaild, skill62;
	define handle_once, skill63;
	my.handle_once = 0;
	my.skill80 = 0;
	//assign speed up to entity_type 20
	my.entity_type = 5;
	my.sub_type = 5;
	//assign that speed up is still available
	my.vaild = 1;
	
	
	//enable CD	
	my.trigger_range = 10;
	my.ENABLE_trigger = ON;
	my.EVENT = trigger_event;
	//enable CD
	
	
	//Fade out the power up
	PowerUp_Appear();
	
	//Char will have to set vaild to 0 to take power
	while(my.vaild==1){
		power_glow();
		wait(1);
	}
	
	PowerUp_Disappear();	
}


function PowerUp_Appear{	
	//set the entity to tansparent and alpha to 100	
	my.transparent = ON;
	//my.flare=on;
	//my.bright=on;
	//indicate up
	my.skill80 = 0;
	my.alpha=0;
	
	my.scale_x = 4;
	my.scale_y = 4;
	my.scale_z = 4;
	
	//push up the entity
	my.z = my.z+400;
	trace_mode = ignore_me+use_box+ignore_models;
	result = trace(vector(my.x,my.y,my.z),vector(my.x,my.y,my.z-400));
	
	my.z = my.z - result + 30;
	
	while (my.alpha <= 100){
		my.alpha += 10*time;
		wait(1);
	}
	my.transparent = OFF;
}

function PowerUp_Disappear{
	my.transparent = ON;
	my.alpha = 100;
	
	while (my.alpha >= 0){
		my.alpha -= 25*time;
		//		my.scale_x += 0.5;
		//		my.scale_y += 0.5;
		//		my.scale_z += 0.5;
		wait(1);
	}
	
	//play sound
	playObtainPowerSound();
	PCRATE = PCRATE - 1;
	//my.passable = on;
	//offset the z to go below the viewing area
	my.z = my.z - 1000;
	//showPwrUpText();
	wait(-15);
	//destroy the whole entity
	ent_remove(me);
}

function power_glow(){	
	
	ent_animate(me,"frame", rotate_percent, anm_cycle);
	rotate_percent +=  2 * time_step;
	
	

	if(my.skill80 == 1){
		my.scale_x -= 0.1;
		my.scale_y -= 0.1;
		my.scale_z -= 0.1;
		if(my.scale_x <= 3){
			my.skill80 = 0;
		}
	}
	
	if(my.skill80 == 0){
		my.scale_x += 0.1;
		my.scale_y += 0.1;
		my.scale_z += 0.1;
		if(my.scale_x >= 4){
			my.skill80 = 1;
		}
		
	}

}

var powerup1Sound;
var powerup1SoundHandle;

function playObtainPowerSound()
{
	powerup1Sound = snd_create("powerup1.wav");
	// play the sound
	powerup1SoundHandle = snd_play(powerup1Sound,100,0);
	// wait until finished
	//while (snd_playing(powerup1SoundHandle)) { wait(1); }
	// remove the sound
	//snd_remove(powerup1Sound);
}

//CODING FOR POWER UP WORDS
font pwrUpFont = "Jokerman", 1, 80;

panel PowerSpeedUp(){
	pos_x = 0;
	pos_y = 0;
	
	digits = 0,0, "SPEED UP!", pwrUpFont, 1, 0;
}

panel PowerInvincible(){
	pos_x = 0;
	pos_y = 0;
	
	digits = 0,0, "INVINCIBLE!", pwrUpFont, 1, 0;
}

panel PowerInvisible(){
	pos_x = 0;
	pos_y = 0;
	
	digits = 0,0, " BLINDED! ", pwrUpFont, 1, 0;
}

panel PowerDoublePoint(){
	pos_x = 0;
	pos_y = 0;
	
	digits = 0,0, "DOUBLE POINT!", pwrUpFont, 1, 0;
}

panel PowerMine(){
	pos_x = 0;
	pos_y = 0;
	
	digits = 0,0, " WEAPON UP! ", pwrUpFont, 1, 0;
}

var wordOffset = 200;

function showPwrUpText(){
	
	if(my.sub_type == 1){
		//make it center
		PowerSpeedUp.pos_x = screen_size.x/2 -wordOffset;
		PowerSpeedUp.pos_y = screen_size.y/2 -wordOffset;
		
		PowerSpeedUp.visible = on;
		wait(-1);
		PowerSpeedUp.visible = off;
	}
	
	if(my.sub_type == 2){
		//make it center
		PowerInvisible.pos_x = screen_size.x/2 - wordOffset;
		PowerInvisible.pos_y = screen_size.y/2 - wordOffset;
		
		PowerInvisible.visible = on;
		wait(-1);
		PowerInvisible.visible = off;
	}
	
	if(my.sub_type == 3){
		//make it center
		PowerInvincible.pos_x = screen_size.x/2 -wordOffset;
		PowerInvincible.pos_y = screen_size.y/2 -wordOffset;
		
		PowerInvincible.visible = on;
		wait(-1);
		PowerInvincible.visible = off;

	}
	
	if(my.sub_type == 4){
		//make it center
		PowerDoublePoint.pos_x = screen_size.x/2 - 300;
		PowerDoublePoint.pos_y = screen_size.y/2 - wordOffset;
		
		PowerDoublePoint.visible = on;
		wait(-1);
		PowerDoublePoint.visible = off;
	}
	
	if(my.sub_type == 5){
		//make it center
		PowerMine.pos_x = screen_size.x/2 - wordOffset;
		PowerMine.pos_y = screen_size.y/2 - wordOffset;
		
		PowerMine.visible = on;
		wait(-1);
		PowerMine.visible = off;
	}
}