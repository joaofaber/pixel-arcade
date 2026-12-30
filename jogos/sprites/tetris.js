const shapes=[
 [[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[0,1,1],[1,1,0]],
 [[1,1,0],[0,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]]
];
function drawTetrisBlock(x,y,size,active){
 rect(x,y,size-1,size-1,C.dark);
 rect(x+2,y+2,size-5,size-5,active?C.light:C.mid);
}
