
//Variable for CRATE
var MAX_CCRATE = 20;
var MAX_PCRATE = 5;
var MAX_BCRATE = 2;
var CCRATE = 0;
var PCRATE = 0;
var BCRATE = 0;
var RND_SEED;
var location_x;
var location_y;
// Variables for black fox's points
var Blackfox_valid = 0;
var Blackfox_pts = 0;

//This are the variable use for the update of the almount of chicken is being sucked
var RED_CHIX = 0;
var GOLD_CHIX = 0;
var WHITE_CHIX = 0;
var BLACK_CHIX = 0;
var TOTAL_CHIX = 0;

//Variables to store the high scores
var highScore[5] = 50,40,30,20,10;

//Variable for file
var_nsave highScoreFile;


include <UI.wdl>;
include <radar.wdl>;
include <fox.wdl>;
include <Chicken.wdl>;
include <PowerUp.wdl>;
include <Crate.wdl>;
include <Tree.wdl>;
include <blackfox.wdl>;

var video_mode = 8; // 1024x800 pixels
var video_depth = 32; // 32 bit mode
var video_screen = 1;
//
string level_wmb = <levelmap.wmb>; 
//Code for selecting player 1 or player 2
entity* blackfox;
// Bmaps

bmap pcxArrow = <arrow.pcx>; // pointer arrow

bmap bmpPlayer_1_Button = <player_1_button.bmp>; // player 1 panel
bmap bmpPlayer_2_Button = <player_2_button.bmp>; // player 2 panel

bmap startup = <startup.bmp>; // background panel
bmap splash_screen = <logolite.pcx>; // splash panel
bmap story_screen = <story.bmp>; // story panel
bmap start_screen = <start.bmp>; // story panel
bmap startgame_but = <startgame.bmp>; // story panel
bmap startgame_over_but = <startgame_over.bmp>; // story panel
bmap show_control_but = <showcontrol.bmp>; // story panel
bmap show_control_over_but = <showcontrol_over.bmp>; // story panel
bmap help_screen = <help.bmp>; //help panel
//--------------------------------------------------------------------

// Panels

//--------------------------------------------------------------------

//Player mode selection panels
panel help_panel
{
	bmap = help_screen;
	layer = 103;
	pos_x = 0;
	pos_y = 0;
	on_click = show_control;
	//flags = overlay, refresh;
}
panel pnlPlayer_1_Button
{
	bmap = bmpPlayer_1_Button;
	layer = 104;
	pos_x = 0;
	pos_y = 0;
	on_click = set_player_1;
	flags = overlay,refresh;
}

panel pnlPlayer_2_Button
{
	bmap = bmpPlayer_2_Button;
	layer = 104;
	pos_x = 0;
	pos_y = 0;
	on_click = set_player_2;
	flags = overlay,refresh;
}

panel bkgnd_panel
{
	bmap = startup;
	layer = 103;
	pos_x = 0;
	pos_y = 0;
	alpha = 0;
}

panel splash
{
	bmap = splash_screen;
	layer = 100;
	pos_x = 0;
	pos_y = 0;
	alpha = 0;
}

panel story
{
	bmap = story_screen;
	layer = 105;
	pos_x = 0;
	pos_y = 0;
	alpha = 0;
	on_click = continue_game;
}
panel start
{
	bmap = start_screen;
	layer = 101;
	pos_x = 0;
	pos_y = 0;
	alpha = 0;
}
panel start_Button
{
	bmap = startgame_but;
	button = 0,0, startgame_but, 	startgame_but, 	startgame_over_but, 	show_bkgnd, null, null;
	layer = 102;
	pos_x = 0;
	pos_y = 0;
	//flags = overlay,refresh;
}

panel control_Button
{
	bmap = show_control_but;
	button = 0,0, show_control_but, 	show_control_but, 	show_control_over_but, 	show_control, null, null;
	layer = 102;
	pos_x = 0;
	pos_y = 0;
	//flags = overlay,refresh;
}

// Variables
define FALSE, 0;

define TRUE, 1;
var noClickStart = TRUE;
var noClickStory = TRUE;
var player_mode_not_set = TRUE; // don't start game until profession set
var player_mode = 0;//Player mode starts at 0
var startMusic;
var startMusicHandle;
var mainMusic;
var mainMusicHandle;

function main()
{
	fps_max = 30;
	play_start();
	init_display(); // initiliaze text positions as necessary
	splash.visible = ON;
	fade_in(1);
	wait(-1);
	fade_out(1);
	wait(2);
	fade_in(2);
	//wait(2);
	mouse_mode = 2;
	mouse_on();
	while(noClickStart){
		wait(1);
	}
	fade_out(2);
	wait(2);
	fade_in(3);
	wait(-1);
	
	level_load ("levelmap.wmb");
	wait(-1);
	//wait(2);
	ent_create("black_chix.MDL", Vector(0, 0, -1000), Chicken_Fly);
	ent_create("golden_chix.MDL", Vector(0, 0, -1000), Chicken_Fly);
	ent_create("red_chix.MDL", Vector(0, 0, -1000), Chicken_Fly);
	ent_create("white_chix.MDL", Vector(0, 0, -1000), Chicken_Fly);
	wait (5);
	file_delete("start0.SAV");	// remove any old savefile
	wait(1);
	if( game_save("start",0,SV_ALL) <= 0)
	{
		diag("\nWARNING! main - Cannot save 'start' of level (ignore on restarts).");
	}
	else
	{
		diag("\nWDL: main - Game 'start' saved.");
	}
	while(player_mode_not_set)
	{
		
		wait(1);//The game will wait until the player has selected a profession in the panels
	}
	readHighScore();
	fade_out(3);
	wait(2);
	fade_in(4);
	wait(-1);
	//Hide every thing and turn every panel off after profession has been selected
	while(noClickStory){
		wait(1);
	}
	show_UI();
	
	if(player_mode == 1 || player_mode ==2)
	{
		//show panes
		play_main();
		position_pn();
		camera.x = 0; // set a static position for the camera
		camera.y = -480;
		camera.z = 1000;
		camera.pan = 90; // set the correct orientation for the camera
		camera.tilt = -68; // using its pan and tilt angles
		if(player_mode ==1){
			me = ent_create("fox.mdl",vector(48,48,90), player_action);
			LOAD_BLACKFOX();
		}
		if(player_mode ==2){
			me = ent_create("blackfox.mdl",vector(48,48,90), player_action);
		}
		randomize();
		//run game end check mechanism
		check_game_end();
		//wait(-1);
		LOAD_TREE();
		while(1){
			//		mouse_pos.x = pointer.x;
			//		mouse_pos.y = pointer.y;
			//	mouse_look();
			
			RND_SEED = 3; //int(random(100));
			if(RND_SEED == 3) {
				wait(-1);
				Load_CCrate();
				Load_PCRATE();
				Load_BCrate();
			}
			wait(1);
		}
	}
}
function	main_restart_game()
{
	// wait 3 frames (for triple buffering) until it is flipped to the foreground
	wait(3);

	// freeze the game
	freeze_mode = 1;

	if( game_load("start",0) <= 0)
	{
		diag("\nWARNING! main_restart_game - Cannot load 'start' of level.");
	}
	else
	{
		diag("\nWDL: main_restart_game - Game 'start' loaded");
		stop_start();
		play_start();
	}


	// un-freeze the game
	freeze_mode = 0;
}
FUNCTION Load_CCrate(){
	
	//check is Crate is maximum
	if(MAX_CCRATE > CCRATE){
		//wait(1);
		location_x = int(random(1800)-900);
		//wait(1);
		location_y = int(random(1800)-900);
		//location_x = int(random(50)-25);
		//location_y = int(random(50)-25);
		you = ent_create("crate.MDL", Vector(location_x,location_y,100), Chicken_Crate);
	}
}

FUNCTION Load_PCrate(){
	
	if(MAX_PCRATE > PCRATE){
		location_x = int(random(1800)-900);
		location_y = int(random(1800)-900);
		you = ent_create("crate.MDL", Vector(location_x,location_y,100), Power_Crate);
	}
}

FUNCTION Load_BCrate(){
	
	if(MAX_BCRATE > BCRATE){
		location_x = int(random(1800)-900);
		location_y = int(random(1800)-900);
		you = ent_create("crate.MDL", Vector(location_x,location_y,100), Booby_Crate);
	}
}
function mouse_on()

{

	MOUSE_MAP = pcxArrow;

	while(MOUSE_MODE > 0)

	{

		MOUSE_POS.X = POINTER.X;

		MOUSE_POS.Y = POINTER.Y;

		wait(1); // now move it over the screen

	}

}
FUNCTION LOAD_TREE(){
	location_x = int(random(1800)-900);
	location_y = int(random(1800)-900);
	you = ent_create("tree.MDL", Vector(location_x,location_y,0), Tree);
	location_x = int(random(1800)-900);
	location_y = int(random(1800)-900);
	you = ent_create("tree.MDL", Vector(location_x,location_y,0), Tree);
	location_x = int(random(1800)-900);
	location_y = int(random(1800)-900);
	you = ent_create("tree.MDL", Vector(location_x,location_y,0), Tree);
}
function init_display()

{	
	bigGunInfo_pn.visible = OFF;
	btm_left_pan.visible = OFF;
	btm_right_pan.visible = OFF;
	chicken_pn.visible = OFF;
	dblPtInfo_pn.visible = OFF;
	invincibleInfo_pn.visible = OFF;
	invisibleInfo_pn.visible = OFF;
	malletInfo_pn.visible = OFF;
	noneInfo_pn.visible = OFF;
	spdUpInfo_pn.visible = OFF;
	wpnUpInfo_pn.visible = OFF;
	red_ptr.visible = OFF;
	main_pn.visible = OFF;
	radar.visible = OFF;
	
	splash.pos_y = 0;
	splash.pos_x = 0;
	bkgnd_panel.pos_y = 0;
	bkgnd_panel.pos_x = 0;
	start.pos_y = 0;
	start.pos_x = 0;
	story.pos_y = 0;
	story.pos_x = 0;
	
	start_Button.pos_x = 371;
	start_Button.pos_y = 477;
	
	control_Button.pos_x = 371;
	control_Button.pos_y = 548;
	help_panel.pos_x = 256;
	help_panel.pos_y = 200;
	
	pnlPlayer_1_Button.pos_y = 337;

	pnlPlayer_1_Button.pos_x = 214;

	pnlPlayer_2_Button.pos_y = 337;

	pnlPlayer_2_Button.pos_x = 652;

}
function show_bkgnd{
	noClickStart = FALSE;
}
function show_UI{
	mouse_off(); // turn mouse off
	// hide profession selection panels
	splash.visible = OFF;
	start.visible = OFF;
	bkgnd_panel.visible = OFF;
	story.visible = OFF;
	start_Button.visible = OFF;
	control_Button.visible = OFF;
	pnlPlayer_1_Button.visible = OFF;
	pnlPlayer_2_Button.visible = OFF;
	bigGunInfo_pn.visible = ON;
	btm_left_pan.visible = ON;
	btm_right_pan.visible = ON;
	chicken_pn.visible = ON;
	dblPtInfo_pn.visible = ON;
	invincibleInfo_pn.visible = ON;
	invisibleInfo_pn.visible = ON;
	malletInfo_pn.visible = ON;
	noneInfo_pn.visible = ON;
	spdUpInfo_pn.visible = ON;
	wpnUpInfo_pn.visible = ON;
	red_ptr.visible = ON;
	main_pn.visible = ON;
	radar.visible = ON;
	stop_start();
}
function show_control{
	if(help_panel.visible == ON){
		help_panel.visible = OFF;
	}
	else {
		help_panel.visible = ON;
	}
}
function continue_game{
	noClickStory = FALSE;
}

function set_player_1()
{
	player_mode_not_set = FALSE;
	player_mode = 1;
}
function set_player_2()
{
	
	player_mode_not_set = FALSE;
	player_mode = 2;
}
function mouse_off()
{

	mouse_mode = 0;

}
function fade_in(fade_what){

	if(fade_what == 1){
		splash.transparent = ON;
		splash.visible = ON;
		//splash.alpha = 0;
		
		while (splash.alpha < 100){
			splash.alpha += 2*time;
			wait(1);
		}
		splash.alpha = 100;
		splash.transparent = OFF; 
	}
	if(fade_what == 3){
		
		bkgnd_panel.transparent = ON;
		bkgnd_panel.visible = ON;
		
		while (bkgnd_panel.alpha < 100){
			bkgnd_panel.alpha += 2*time;
			wait(1);
		}
		bkgnd_panel.alpha = 100;
		bkgnd_panel.transparent = OFF;
		pnlPlayer_1_Button.visible = ON;

		pnlPlayer_2_Button.visible = ON;;
	}
		if(fade_what == 2){
		
		start.transparent = ON;
		start.visible = ON;
		
		while (start.alpha < 100){
			start.alpha += 2*time;
			wait(1);
		}
		start.alpha = 100;
		start.transparent = OFF;
		start_Button.visible = ON;
		control_Button.visible = ON;
	}
		if(fade_what == 4){
		story.transparent = ON;
		story.visible = ON;
		while (story.alpha < 100){
			story.alpha += 2*time;
			wait(1);
		}
		story.alpha = 100;
		story.transparent = OFF; 
	}
}
function fade_out(fade_what){

	if(fade_what == 1){
		
		splash.transparent = OFF;
		while (splash.alpha > 0){
			splash.alpha -= 2*time;
			wait(1);
		}
		splash.transparent = OFF; 
		splash.visible = OFF;
	}
	if(fade_what == 3){
		pnlPlayer_1_Button.visible = OFF;
		pnlPlayer_2_Button.visible = OFF; 
		start.transparent = OFF;
		while (start.alpha > 0){
			start.alpha -= 2*time;
			wait(1);
		}
		start.transparent = OFF; 
		start.visible = OFF;
	}
		if(fade_what == 2){
		start_Button.visible = OFF;
		control_Button.visible = OFF; 
		bkgnd_panel.transparent = OFF;
		while (bkgnd_panel.alpha > 0){
			bkgnd_panel.alpha -= 2*time;
			wait(1);
		}
		bkgnd_panel.transparent = OFF; 
		bkgnd_panel.visible = OFF;
	}
}
function play_start(){
	startMusic = snd_create("start.ogg");
	startMusicHandle = snd_loop(startMusic, 100, 0); 
}
function stop_start(){
	snd_STOP(startMusicHandle);
}
function play_main(){
	mainMusic = snd_create("chicken_dance.ogg");
	mainMusicHandle = snd_loop(mainMusic, 60, 0); 
}
function stop_main(){
	snd_STOP(mainMusicHandle);
	//snd_remove(mainMusicHandle);
}

//////////////////new sounds added////////////////////

function play_win(){
	mainMusic = snd_create("Triumph.ogg");
	mainMusicHandle = snd_play(mainMusic, 100, 0); 
	while (snd_playing(mainMusicHandle)) { wait(1); }
	//remove the sound
	snd_remove(mainMusicHandle);
}

function play_lose(){
	mainMusic = snd_create("lose.ogg");
	mainMusicHandle = snd_play(mainMusic, 100, 0); 
	while (snd_playing(mainMusicHandle)) { wait(1); }
	//remove the sound
	snd_remove(mainMusicHandle); 
}
FUNCTION LOAD_BLACKFOX(){
	
	location_x = int(random(1800-900));
	location_y = int(random(1800-900));
	
	blackfox = ent_create("blackfox.mdl",vector(location_x,location_y,0), create_blackfox);
	setBedros();
}
/////////////////////////////////////////////////////
//function mouse_look() {
	//	if(mouse_right == 0){
		//		mouse_mode = 2;
	//	}
	//	else {
		//		mouse_mode = 0;
	//	}
//}