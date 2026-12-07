<?php
// Fresh, synthetic local course only. No modifications to existing courses.
define('CLI_SCRIPT',true);require('/var/www/html/config.php');
require_once($CFG->dirroot.'/course/lib.php');require_once($CFG->libdir.'/gradelib.php');
if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new RuntimeException('Fuera del laboratorio');
$s=getenv('GRADEFLOW_FIXTURE_SUFFIX');if(!preg_match('/^[1-9]\d{0,2}$/',$s))throw new RuntimeException('Indica sufijo nuevo');
$short='GF-FORMULA-'.$s;if($DB->record_exists('course',['shortname'=>$short]))throw new RuntimeException('Curso ya existe');
\core\session\manager::set_user(get_admin());$course=create_course((object)['fullname'=>'GradeFlow fórmulas sintéticas '.$s,'shortname'=>$short,'category'=>1]);
$instance=$DB->get_record('enrol',['courseid'=>$course->id,'enrol'=>'manual'],'*',MUST_EXIST);$role=$DB->get_record('role',['shortname'=>'student'],'*',MUST_EXIST);
$scaleid=$DB->insert_record('scale',(object)['courseid'=>$course->id,'userid'=>get_admin()->id,'name'=>'No hecho / Hecho','scale'=>'No hecho,Hecho','description'=>'Escala sintética de laboratorio','descriptionformat'=>0,'timemodified'=>time()]);
function item($course,$id,$type=GRADE_TYPE_VALUE,$scaleid=null){$x=new grade_item(['courseid'=>$course,'itemtype'=>'manual','itemname'=>'Sintético '.$id,'idnumber'=>'GF-F-'.$id,'gradetype'=>$type,'grademin'=>0,'grademax'=>10,'scaleid'=>$scaleid],false);$x->insert('gradeflow-lab');return $x;}
$fund=item($course->id,'fund');$other=item($course->id,'other');$state=item($course->id,'state',GRADE_TYPE_SCALE,$scaleid);
$cap=item($course->id,'cap');$nullcheck=item($course->id,'zero');$stated=item($course->id,'stated');$safe=item($course->id,'safe');
$cap->set_calculation('=if([[GF-F-fund]]<5,min(4,([[GF-F-fund]]+[[GF-F-other]])/2),([[GF-F-fund]]+[[GF-F-other]])/2)');
$nullcheck->set_calculation('=if([[GF-F-fund]]==0,1,0)+[[GF-F-other]]*0');
$stated->set_calculation('=if([[GF-F-state]]==2,[[GF-F-fund]],0)');
$safe->set_calculation('=if([[GF-F-state]]==2,[[GF-F-fund]]/[[GF-F-other]],0)');
$cases=[['fund'=>4,'other'=>8,'state'=>2],['fund'=>5,'other'=>8,'state'=>2],['fund'=>0,'other'=>8,'state'=>2],['fund'=>null,'other'=>8,'state'=>2],['fund'=>8,'other'=>null,'state'=>1],['fund'=>8,'other'=>8,'state'=>null],['fund'=>null,'other'=>null,'state'=>null]];
foreach($cases as $i=>$c){$u=$DB->get_record('user',['username'=>'gfvacioalumno'.($i===0?'':sprintf('%02d',$i+1))],'*',MUST_EXIST);enrol_get_plugin('manual')->enrol_user($instance,$u->id,$role->id);foreach(['fund'=>$fund,'other'=>$other,'state'=>$state] as $k=>$item)if($c[$k]!==null)$item->update_final_grade($u->id,$c[$k],'gradeflow-lab');$cases[$i]['userid']=$u->id;}
grade_regrade_final_grades($course->id);
foreach($cases as &$c){foreach(['cap'=>$cap,'zero'=>$nullcheck,'stated'=>$stated,'safe'=>$safe] as $k=>$item){$g=$DB->get_record('grade_grades',['itemid'=>$item->id,'userid'=>$c['userid']]);$c[$k]=$g&&$g->finalgrade!==null?(float)$g->finalgrade:null;}unset($c['userid']);}unset($c);
function same($actual,$expected,$label){if($actual!==$expected)throw new RuntimeException($label.' esperaba '.var_export($expected,true).' recibió '.var_export($actual,true));}
same($cases[0]['cap'],4.0,'Fundamental 4');same($cases[1]['cap'],6.5,'Fundamental 5');same($cases[2]['zero'],1.0,'Cero');same($cases[3]['zero'],1.0,'Ausencia con otra nota');same($cases[0]['stated'],4.0,'Hecho');same($cases[4]['stated'],0.0,'No hecho');same($cases[5]['stated'],0.0,'Estado ausente');same($cases[6]['cap'],null,'Todas las notas ausentes');same($cases[4]['safe'],null,'División por cero en rama no seleccionada');
echo json_encode($cases,JSON_THROW_ON_ERROR|JSON_PRETTY_PRINT),"\n";
