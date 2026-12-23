/* Read-only exact search for challenges; heuristic recommendation for classic. */
const NumberHint=(()=>{
  const dirs=['up','right','down','left'];
  function solve(board,goal,remaining){
    const E=globalThis.MergePuzzle;
    if(!Number.isInteger(remaining)||remaining<=0||E.isGoal(board,goal))return null;
    const visited=new Set([board.join(',')]),queue=[{board,depth:0,first:null}];
    for(let i=0;i<queue.length;i++){
      const cur=queue[i];if(cur.depth>=remaining)continue;
      for(const dir of dirs){
        const q=E.slide(cur.board,dir);if(!q.changed)continue;
        const first=cur.first||dir,depth=cur.depth+1;
        if(E.isGoal(q.board,goal))return {dir:first,distance:depth};
        if(depth>=remaining)continue;
        const key=q.board.join(',');if(visited.has(key))continue;
        visited.add(key);queue.push({board:q.board,depth,first});
      }
    }
    return null;
  }
  function classic(board){
    const E=globalThis.MergePuzzle;
    const options=dirs.map(dir=>({dir,...E.slide(board,dir)})).filter(x=>x.changed);
    if(!options.length)return null;
    const future=x=>Math.max(...dirs.map(d=>E.slide(x.board,d).merges));
    options.sort((a,b)=>b.merges-a.merges||b.score-a.score||future(b)-future(a));
    return {dir:options[0].dir};
  }
  return Object.freeze({solve,classic});
})();
